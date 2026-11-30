// Encrypted game packets over an MQTT WebSocket relay. The relay sees only opaque topics and ciphertext.
(function(){
class Events{constructor(){this.handlers={}}on(type,fn){(this.handlers[type]??=[]).push(fn);return this}emit(type,...args){for(const fn of this.handlers[type]||[])fn(...args)}}
const prefix='azat-seabattle-v1/',enc=new TextEncoder(),dec=new TextDecoder();
async function info(id){const digest=await crypto.subtle.digest('SHA-256',enc.encode(id));const topic=prefix+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');const key=await crypto.subtle.importKey('raw',digest,{name:'AES-GCM'},false,['encrypt','decrypt']);return {topic,key}}
// Topic and encryption key use independent hashes so a topic never reveals the key.
async function address(id){const route=await info('route:'+id),secret=await info('secret:'+id);return {topic:route.topic,key:secret.key}}
class Channel extends Events{constructor(peer,id){super();this.owner=peer;this.peer=id;this.open=false;this.seen=new Set();this.last=Date.now();this.chain=Promise.resolve()}
activate(){if(this.open)return;this.open=true;this.emit('open');this.heartbeat=setInterval(()=>{if(Date.now()-this.last>25000){this.close();return}this.owner.packet(this.peer,{kind:'ping'})},5000)}
send(data){if(!this.open)return;this.chain=this.chain.then(()=>this.owner.packet(this.peer,{kind:'data',seq:crypto.randomUUID(),data})).catch(()=>this.close())}
close(){if(!this.open)return;this.owner.packet(this.peer,{kind:'bye'}).catch(()=>{});this.finish()}
finish(){if(!this.open)return;this.open=false;clearInterval(this.heartbeat);this.emit('close')}
}
class RelayPeer extends Events{constructor(){super();this.id=crypto.randomUUID();this.channels=new Map();this.start()}
async start(){try{this.addr=await address(this.id);this.client=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'sea-'+this.id,clean:true,reconnectPeriod:0,connectTimeout:20000,keepalive:15});this.client.on('connect',()=>this.client.subscribe(this.addr.topic,{qos:1},err=>{if(err)this.emit('error',{type:'relay-subscribe'});else this.emit('open',this.id)}));this.client.on('message',(_,payload)=>this.receive(payload));this.client.on('error',()=>this.emit('error',{type:'relay-unavailable'}));this.client.on('close',()=>{for(const c of this.channels.values())c.finish();this.emit('disconnected')})}catch{this.emit('error',{type:'relay-start'})}}
connect(id){const c=new Channel(this,id);this.channels.set(id,c);this.packet(id,{kind:'offer'}).catch(()=>this.emit('error',{type:'relay-send'}));return c}
async packet(id,msg){if(!this.client?.connected)return;const a=await address(id),iv=crypto.getRandomValues(new Uint8Array(12));const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},a.key,enc.encode(JSON.stringify({...msg,from:this.id})));const bytes=new Uint8Array(12+encrypted.byteLength);bytes.set(iv);bytes.set(new Uint8Array(encrypted),12);this.client.publish(a.topic,bytes,{qos:1,retain:false})}
async receive(payload){try{const bytes=new Uint8Array(payload);if(bytes.length>50000)return;const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},this.addr.key,bytes.slice(12));const msg=JSON.parse(dec.decode(plain));if(typeof msg.from!=='string'||!/^[a-f0-9-]{36}$/.test(msg.from))return;let c=this.channels.get(msg.from);if(msg.kind==='offer'){if(c){if(c.open)this.packet(c.peer,{kind:'ack'});return}c=new Channel(this,msg.from);this.channels.set(msg.from,c);this.emit('connection',c);await this.packet(msg.from,{kind:'ack'});c.activate();return}if(!c)return;c.last=Date.now();if(msg.kind==='ack')c.activate();if(msg.kind==='bye')c.finish();if(msg.kind==='data'&&c.open&&!c.seen.has(msg.seq)){c.seen.add(msg.seq);c.emit('data',msg.data)}}catch{/* Ignore unrelated or malformed public-broker traffic. */}}
}
window.Peer=RelayPeer;
})();
