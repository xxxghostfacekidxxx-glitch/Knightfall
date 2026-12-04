// Retry only transient failures and only when no device accepted the push.
// A partial success must not be replayed to devices that already received it.
export function isTransientPushStatus(status) {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

export function shouldRetryPushDelivery(delivery) {
  if (!delivery || typeof delivery !== "object") return true;
  const accepted = Number(delivery.accepted) || 0;
  const transient = Number(delivery.transient) || 0;
  return accepted === 0 && transient > 0;
}

// A partial success normally fans out retries only to failed endpoints. If
// enqueueing one of those endpoint jobs fails, retry the original queue item
// as a last-resort recovery path rather than silently losing that device.
export function shouldRetryPushQueueMessage(delivery,retryEnqueueFailed=false) {
  return Boolean(retryEnqueueFailed) || shouldRetryPushDelivery(delivery);
}
