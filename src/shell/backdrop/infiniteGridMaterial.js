import { Color, DoubleSide, ShaderMaterial } from "three";

const vertexShader = /* glsl */ `
  uniform float uDistance;
  varying vec3 vWorld;
  void main() {
    // A 2x2 plane laid flat (xz), scaled out and re-centred under the camera: an endless floor.
    vec3 pos = position.xzy * uDistance;
    pos.xz += cameraPosition.xz;
    vWorld = (modelMatrix * vec4(pos, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uSize;
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uDistance;
  varying vec3 vWorld;

  float gridLine(float size) {
    vec2 r = vWorld.xz / size;
    // Lines across X are static; lines across Z scroll with uTime (fly-through effect).
    vec2 a = abs(fract(r - 0.5) - 0.5) / fwidth(r);
    vec2 b = abs(fract(r - uTime) - 0.5) / fwidth(r);
    return 1.0 - min(min(a.x, b.y), 1.0);
  }

  void main() {
    float fade = 1.0 - min(distance(cameraPosition.xz, vWorld.xz) / uDistance, 1.0);
    float line = gridLine(uSize);
    float alpha = line * pow(fade, 3.0);
    if (alpha <= 0.002) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

/**
 * Endless anti-aliased grid (technique as on based.gg, reimplemented for current three.js).
 * @param {{ size: number, color: string, distance: number }} opts
 */
export function createInfiniteGridMaterial({ size, color, distance }) {
  return new ShaderMaterial({
    uniforms: {
      uSize: { value: size },
      uTime: { value: 0 },
      uColor: { value: new Color(color) },
      uDistance: { value: distance },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
}
