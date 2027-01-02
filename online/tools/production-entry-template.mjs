// Copied into the production artifact; endpoint comes exclusively from build-generated config.
import {BonkOnlineClient} from './bonk-online-client.mjs?v=public-beta-4';
import {baseUrl} from './production-config.mjs';
const renderer=window.BonkOnlineRender;
let preparedSelf=null;
const client=new BonkOnlineClient({baseUrl,supportsCrater:true,callbacks:{
 onStatus:renderer.status,onLobby:renderer.lobby,onPrepare:async m=>{preparedSelf=null;await renderer.boot(m);preparedSelf=m.self;},onStart:m=>{if(preparedSelf===m.self){preparedSelf=null;return}return renderer.boot(m).catch(e=>{console.error(e);renderer.error(e.message)})},onState:renderer.state,onEnd:renderer.end,onPing:renderer.ping,onPeerStatus:onlinePresentation.peerStatus,onChat:renderer.chat,onChatRejected:renderer.chatRejected,onError:renderer.error
}});
renderer.attach(client);
client.resume();
