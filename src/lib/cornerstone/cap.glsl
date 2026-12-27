//VTK::System::Dec
//VTK::PositionVC::Dec
//VTK::Output::Dec
uniform highp sampler3D volumeTexture[2];
uniform mat4 WCTCMatrix0;
void main(){
  vec3 f=(WCTCMatrix0*vertexWCVSOutput).xyz;
  if(any(lessThan(f,vec3(0.)))||any(greaterThan(f,vec3(1.))))discard;
  int id=int(floor(texture(volumeTexture[0],f).r*255.+.5));
  vec4 c=texelFetch(volumeTexture[1],ivec3(id,0,0),0);
  vec3 spacing=texelFetch(volumeTexture[1],ivec3(0,1,0),0).xyz;
  vec3 cell=(f*vec3(textureSize(volumeTexture[0],0))-.5)*spacing/27.;
  vec3 grid=abs(fract(cell-.5)-.5)/max(fwidth(cell),vec3(.0001));
  vec3 line=(1.-smoothstep(vec3(.1),vec3(.8),grid))*step(vec3(.0001),fwidth(cell));
  float g=max(line.x,max(line.y,line.z));
  vec4 glass=vec4(.09,.75,.65,.145+.105*g);
  gl_FragData[0]=c.a>0.?vec4(mix(c.rgb,vec3(.23,.78,.7),.12),c.a):glass;
  //VTK::RenderPassFragmentShader::Impl
}
