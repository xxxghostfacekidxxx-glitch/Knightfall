export function isWebPushConfigured(env) {
  return ["VAPID_PUBLIC_KEY","VAPID_PRIVATE_KEY","VAPID_SUBJECT"].every(name =>
    typeof env?.[name] === "string" && env[name].trim().length > 0
  );
}
