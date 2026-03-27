uniform sampler2D uDayTexture; // 地球白天贴图
uniform sampler2D uNightTexture; // 地球夜晚贴图
uniform sampler2D uSpecularCloudsTexture; // 云层和镜面反射贴图
uniform vec3 uSunDirection; // 太阳方向向量
uniform vec3 uAtmosphereDayColor; // 大气白天颜色
uniform vec3 uAtmosphereTwilightColor; // 大气晨昏线颜色

varying vec2 vUv; // UV 坐标
varying vec3 vNormal; // 顶点法线
varying vec3 vPosition; // 顶点位置

void main()
{
    // 视图方向（相机到顶点的向量）
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    // 标准化法线
    vec3 normal = normalize(vNormal);
    vec3 color = vec3(0.0);

    // 计算太阳朝向（点积判断光照强度）
    float sunOrientation = dot(uSunDirection, normal);

    // 混合白天和夜晚颜色
    float dayMix= smoothstep(-0.25, 0.5, sunOrientation);
    vec3 dayColor = texture(uDayTexture, vUv).rgb;
    vec3 nightColor = texture(uNightTexture, vUv).rgb;
    color = mix(nightColor, dayColor, dayMix);

    // 获取云层贴图数据 (r 通道为水面/陆地掩码，g 通道为云层掩码)
    vec2 specularCloudsColor = texture(uSpecularCloudsTexture, vUv).rg;

    // 渲染云层
    float cloudsMix = smoothstep(0.5, 1.0, specularCloudsColor.g);
    cloudsMix *= dayMix; // 只在白天显示云层
    color = mix(color, vec3(1.0), cloudsMix);

    // 菲涅尔效应（计算边缘发光）
    float fresnel = dot(viewDirection, normal) + 1.0;
    fresnel = pow(fresnel, 2.0);

    // 大气层颜色计算
    float atmosphereDayMix = smoothstep(-0.5, 1.0, sunOrientation);
    vec3 atmosphereColor = mix(uAtmosphereTwilightColor, uAtmosphereDayColor, atmosphereDayMix);
    // 在边缘叠加大气颜色
    color = mix(color, atmosphereColor, fresnel * atmosphereDayMix);

    // 镜面反射 (Specular)
    vec3 reflection = reflect(-uSunDirection, normal);
    float specular = - dot(reflection, viewDirection);
    specular = max(specular, 0.0);
    specular = pow(specular, 32.0); // 调整反射的高光集中度
    specular *= specularCloudsColor.r; // 只在海面（掩码 r 通道）产生反射
    
    // 镜面反射颜色（受大气颜色和菲涅尔效应影响）
    vec3 specularColor = mix(vec3(1.0), atmosphereColor, fresnel);
    color += specularColor * specular;
    

    // 设置最终输出颜色
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}