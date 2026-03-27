varying vec2 vUv; // 传递 UV 坐标到片段着色器

void main()
{
    vUv = uv;
    
    // Billboard 技术 - 让光晕平面始终面向相机
    // 获取物体在世界空间中的位置（忽略顶点原始位置，从中心点开始）
    vec4 worldPosition = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    // 转换到视图空间
    vec4 viewPosition = viewMatrix * worldPosition;
    
    // 在视图空间中应用缩放（使用模型矩阵的缩放分量）
    // 这样平面会始终平行于屏幕
    vec4 position = vec4(position.xy * vec2(modelMatrix[0][0], modelMatrix[1][1]), 0.0, 0.0);
    viewPosition += position;
    
    // 最终投影到裁剪空间
    gl_Position = projectionMatrix * viewPosition;
}
