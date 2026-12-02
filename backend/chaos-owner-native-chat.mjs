// Only call after the chat handler verifies the authenticated companion scope.
import {nativeReasoningReply} from "./chaos-native-reasoning.mjs";
import {verifiedScriptReply} from "./chaos-verified-scripts.mjs";
export function ownerNativeChatReply({companionMode,hasImage,standalone,engine,message,forgeIntent,explicitIndependent}={}){
 if(companionMode!=="owner"||hasImage||standalone||forgeIntent||explicitIndependent||(engine!==undefined&&engine!=="auto"))return null;
 return verifiedScriptReply(message)||nativeReasoningReply(message);
}
