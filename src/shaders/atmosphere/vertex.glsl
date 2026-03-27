varying vec3 vNormal; // 传递到片段着色器的法线
varying vec3 vPosition; // 传递到片段着色器的世界坐标位置

void main()
{
    // 计算世界坐标位置
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * modelPosition;

    // 计算模型空间的法线（转换到世界空间）
    vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;

    // 传递变量
    vNormal = modelNormal;
    vPosition = modelPosition.xyz;
}