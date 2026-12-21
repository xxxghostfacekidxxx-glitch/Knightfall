import { botAccessPolicy } from "./bot-creator-access.js";
export const BOT_SLOT_PRODUCTS={bot_slot_1:{slots:1,price_cents:199},bot_slot_5:{slots:5,price_cents:799}};
export function effectiveBotLimit(user,extra,{premium=false}={}) {
  const identity=user&&typeof user==="object"?user:{role:String(user||"member"),status:"inactive"};
  return botAccessPolicy(identity,extra,null,premium).limit;
}
