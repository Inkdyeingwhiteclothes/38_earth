uniform sampler2D uLensflareTexture; // 镜头光晕纹理
uniform vec3 uSunPosition;           // 太阳位置（未使用，预留）
uniform vec3 uColor;                 // 光晕颜色
uniform float uIntensity;              // 光晕强度

varying vec2 vUv; // 从顶点着色器传入的 UV 坐标

void main()
{
    // 从纹理中采样光晕图案
    vec4 textureColor = texture2D(uLensflareTexture, vUv);
    
    // 应用颜色和强度
    vec3 color = uColor * textureColor.rgb * uIntensity;
    
    // 使用纹理的 alpha 通道作为透明度
    float alpha = textureColor.a;
    
    // 输出最终颜色（使用加法混合模式叠加）
    gl_FragColor = vec4(color, alpha);
    
    // 色调映射和颜色空间转换
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
