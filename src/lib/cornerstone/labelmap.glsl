//VTK::System::Dec
//VTK::PositionVC::Dec
//VTK::Output::Dec
#define INPUTS 3
uniform highp sampler3D volumeTexture[INPUTS];
uniform mat4 WCTCMatrix0;
uniform float cscale0, cshift0;
#if INPUTS == 4
uniform float cscale3, cshift3;
#endif

// vtkImageResliceMapper supplies world coordinates and VOI scale/shift.
// Reconstruct the exact device pixel centre before the RAS -> voxel rounding:
// tiny interpolation errors can otherwise change a nearest-neighbor ID.
vec3 maskStep,maskGrid;
float label(vec3 p) {
  if(any(lessThan(p,-maskStep*.5))||any(greaterThanEqual(p,(maskGrid-.5)*maskStep)))return 0.;
  return floor(texture(volumeTexture[1],(p/maskStep+.5)/maskGrid).r*255.+.5);
}
vec4 param(int x){return texelFetch(volumeTexture[2],ivec3(x,1,0),0);}
void main() {
  vec4 layerInfo=param(0),focus=param(1);
  int layer=int(layerInfo.x);
  float opacity=layerInfo.y, high=focus.x, low=focus.y;
  bool invert=layerInfo.z>.5, dim=layerInfo.w>.5;
  vec3 center=param(2).xyz,u=param(3).xyz,v=param(4).xyz;
  float scale=param(2).w, pixel=param(3).w;
  vec2 origin=param(5).xy;
  maskStep=param(6).xyz;
  maskGrid=vec3(textureSize(volumeTexture[1],0));
  // VTK can rebase the VBO even on a constant-Z plane. Only its WCTC
  // transform undoes that floating origin. Re-enter local mm via input 0.
  vec3 stepMm=param(7).xyz,grid=vec3(textureSize(volumeTexture[0],0));
  vec3 tc=(WCTCMatrix0*vertexWCVSOutput).xyz;
  vec3 delta=(tc*grid-.5)*stepMm-center;
  vec2 xy=vec2(dot(delta,u),-dot(delta,v));
  vec2 q=(floor(xy*scale+origin)+.5-origin)/scale;
  vec3 p=center+u*q.x-v*q.y;
  vec3 uvw=(p/stepMm+.5)/grid;
  if(any(lessThan(uvw,vec3(0.)))||any(greaterThan(uvw,vec3(1.))))discard;
  float gray=texture(volumeTexture[0],uvw).r*cscale0+cshift0;
#if INPUTS == 4
  // Do not interpolate into a slice until both neighbors are verified.
  vec3 fine=(p/maskStep+.5)/vec3(textureSize(volumeTexture[3],0));
  if (focus.w>.5&&p.z<=(focus.w-1.)*maskStep.z)
    gray=texture(volumeTexture[3],fine).r*cscale3+cshift3;
#endif
  if (isnan(gray)||isinf(gray))discard;
  gray=clamp(gray,0.,1.);
  vec3 rgb=vec3(invert?1.-gray:gray);
  if(layer>0){
    float id=label(p);
    vec4 col=texelFetch(volumeTexture[2],ivec3(int(id),0,0),0);
    if(id>0.5&&col.a>.0){
      bool activeId=id==high||id==low;
      float r=pixel*(activeId?1.95:1.05);
      vec3 dx=u*r,dy=v*r;
      bool edge=label(p-dx)!=id||label(p+dx)!=id||label(p-dy)!=id||label(p+dy)!=id;
      float k=(edge?1.0:layer==2?(activeId?.54:.38):0.)*opacity;
      if(dim&&!activeId)k*=.38;
      vec3 ink=activeId?(id==low?vec3(.95,1.,.94):vec3(.27,.99,.82)):col.rgb;
      if(edge&&activeId&&gray>.64&&!invert)ink=vec3(.04,.69,.59);
      rgb=mix(rgb,ink,k);
    }
  }else if(layer<0&&(high>.5||low>.5)){
    float id=label(p);
    if(id>.5&&(id==high||id==low)){
      vec3 dx=u*1.65/scale,dy=v*1.65/scale;
      bool edge=label(p-dx)!=id||label(p+dx)!=id||label(p-dy)!=id||label(p+dy)!=id;
      rgb=mix(rgb,vec3(.19,.89,.77),edge?.96:id==low?.32:.18);
    }
  }
  gl_FragData[0]=vec4(rgb,1.);
}
