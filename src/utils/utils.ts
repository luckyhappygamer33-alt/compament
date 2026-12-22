export { uid, degToRad, normalizeDegrees };

const uid = () => crypto.randomUUID();

function degToRad(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function normalizeDegrees(degrees: number) {
  return ((degrees % 360) + 360) % 360;
}
