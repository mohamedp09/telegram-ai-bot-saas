const lastMessageTime = new Map<number, number>();

export function checkCooldown(userId: number, cooldownSeconds: number): { allowed: boolean; waitSeconds?: number } {
  const now = Date.now();
  const last = lastMessageTime.get(userId);
  if (!last) {
    return { allowed: true };
  }
  const elapsed = (now - last) / 1000;
  if (elapsed >= cooldownSeconds) {
    return { allowed: true };
  }
  return { allowed: false, waitSeconds: Math.ceil(cooldownSeconds - elapsed) };
}

export function setCooldown(userId: number): void {
  lastMessageTime.set(userId, Date.now());
}
