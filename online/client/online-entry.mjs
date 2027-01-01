import {BonkOnlineClient} from './bonk-online-client.mjs?v=473552fa1df3';
const renderer=window.BonkOnlineRender;
// Test localhost only; production is the existing public QA Worker, never hardcode a QA invite.
const local=location.hostname==='localhost'||location.hostname==='127.0.0.1';
const override=local&&new URLSearchParams(location.search).get('server');
const baseUrl=override||'https://bonkland-online-qa.bonkland-network.workers.dev';
let preparedSelf=null;
const client=new BonkOnlineClient({baseUrl,supportsCrater:location.origin==='https://bonkland-online-qa.bonkland-network.workers.dev'||(local&&new URLSearchParams(location.search).get("crater")==="1"),callbacks:{
 onStatus:renderer.status,onLobby:renderer.lobby,onPrepare:async m=>{preparedSelf=null;await renderer.boot(m);preparedSelf=m.self;},onStart:m=>{if(preparedSelf===m.self){preparedSelf=null;return}return renderer.boot(m).catch(e=>{console.error(e);renderer.error(e.message)})},onState:renderer.state,onEnd:renderer.end,onPing:renderer.ping,onPeerStatus:onlinePresentation.peerStatus,onChat:renderer.chat,onChatRejected:renderer.chatRejected,onError:renderer.error
}});
renderer.attach(client);
client.resume();
