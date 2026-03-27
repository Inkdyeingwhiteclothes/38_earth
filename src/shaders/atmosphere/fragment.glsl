uniform vec3 uSunDirection; // 太阳方向向量
uniform vec3 uAtmosphereDayColor; // 大气白天颜色
uniform vec3 uAtmosphereTwilightColor; // 大气晨昏线颜色

varying vec3 vNormal; // 顶点法线
varying vec3 vPosition; // 顶点位置

void main()
{
    // 视图方向（从相机指向顶点）
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    // 标准化法线
    vec3 normal = normalize(vNormal);
    vec3 color = vec3(0.0);

    // 太阳朝向（计算受光程度）
    float sunOrientation = dot(uSunDirection, normal);

    // 计算大气层颜色（根据太阳位置在晨昏线和白天颜色之间插值）
    float atmosphereDayMix = smoothstep(-0.5, 1.0, sunOrientation);
    vec3 atmosphereColor = mix(uAtmosphereTwilightColor, uAtmosphereDayColor, atmosphereDayMix);
    color += atmosphereColor;

    // 计算边缘透明度 (菲涅尔效果，让球体边缘显得更厚实/发光)
    float edgeAlpha = dot(viewDirection, normal);
    edgeAlpha = smoothstep(0.0, 0.5, edgeAlpha);

    // 计算受光面的透明度（背面/阴影处大气层变薄）
    float dayAlpha = smoothstep(-0.5, 0.0, sunOrientation);

    // 最终透明度结合了边缘效果和太阳光照
    float alpha = edgeAlpha * dayAlpha;

    // 设置最终输出颜色
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}