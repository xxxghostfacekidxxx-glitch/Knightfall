export function isWebPushConfigured(env) {
  const publicKey=env?.VAPID_PUBLIC_KEY;
  const privateKey=env?.VAPID_PRIVATE_KEY;
  const subject=env?.VAPID_SUBJECT;
  const validSubject=typeof subject==="string"&&(/^(mailto:|https:\/\/)/i).test(subject.trim());
  return [publicKey,privateKey].every(value=>typeof value==="string"&&value.trim().length>0)&&validSubject;
}
