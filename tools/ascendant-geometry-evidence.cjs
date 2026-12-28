const DEG=Math.PI/180;
const norm360=value=>((value%360)+360)%360;
function ascendantFromPlaneIntersection(lstDeg,latitudeDeg,obliquityDeg=23.4393){
 if(![lstDeg,latitudeDeg,obliquityDeg].every(Number.isFinite)) return {status:'INVALID',reason:'Inputs must be finite numbers.'};
 if(latitudeDeg<=-90||latitudeDeg>=90) return {status:'UNDEFINED',reason:'The geographic poles do not define a unique local east horizon.'};
 if(obliquityDeg<=0||obliquityDeg>=90) return {status:'INVALID',reason:'Obliquity must be between 0 and 90 degrees.'};
 const theta=norm360(lstDeg)*DEG,phi=latitudeDeg*DEG,eps=obliquityDeg*DEG;
 const zenith=[Math.cos(phi)*Math.cos(theta),Math.cos(phi)*Math.sin(theta),Math.sin(phi)];
 const eclipticNormal=[0,-Math.sin(eps),Math.cos(eps)];
 let v=[
  zenith[1]*eclipticNormal[2]-zenith[2]*eclipticNormal[1],
  zenith[2]*eclipticNormal[0]-zenith[0]*eclipticNormal[2],
  zenith[0]*eclipticNormal[1]-zenith[1]*eclipticNormal[0]
 ];
 const magnitude=Math.hypot(...v);
 if(magnitude<1e-12) return {status:'UNDEFINED',reason:'The horizon/ecliptic intersection is numerically degenerate.'};
 v=v.map(x=>x/magnitude);
 const east=[-Math.sin(theta),Math.cos(theta),0];
 const eastComponent=v[0]*east[0]+v[1]*east[1]+v[2]*east[2];
 if(Math.abs(eastComponent)<1e-10) return {status:'REVIEW',reason:'The intersection lies on the north/south horizon; rising-side selection is singular at this configuration.'};
 if(eastComponent<0) v=v.map(x=>-x);
 const longitude=norm360(Math.atan2(v[1]/Math.cos(eps),v[0])/DEG);
 return {status:'CALCULATED',longitude};
}
function analyticAscendant(lstDeg,latitudeDeg,obliquityDeg=23.4393){
 if(![lstDeg,latitudeDeg,obliquityDeg].every(Number.isFinite)||latitudeDeg<=-90||latitudeDeg>=90||obliquityDeg<=0||obliquityDeg>=90) return null;
 const t=norm360(lstDeg)*DEG,p=latitudeDeg*DEG,e=obliquityDeg*DEG;
 return norm360(Math.atan2(Math.cos(t),-(Math.sin(t)*Math.cos(e)+Math.tan(p)*Math.sin(e)))/DEG);
}
// Correct the analytic expression's branch by selecting the intersection with
// positive projection on the local east vector. Returns REVIEW at the
// north/south-horizon boundary where that projection is zero.
function correctedAnalyticAscendant(lstDeg,latitudeDeg,obliquityDeg=23.4393){
 const base=analyticAscendant(lstDeg,latitudeDeg,obliquityDeg);
 if(base===null) return {status:'INVALID',reason:'Inputs must be finite and within the supported latitude/obliquity range.'};
 const t=norm360(lstDeg)*DEG,p=latitudeDeg*DEG,e=obliquityDeg*DEG;
 const eastProjection=Math.cos(p)*Math.cos(e)+Math.sin(p)*Math.sin(e)*Math.sin(t);
 if(Math.abs(eastProjection)<1e-10) return {status:'REVIEW',reason:'The horizon intersection has no east/west component; rising-side selection is singular.'};
 return {status:'CALCULATED',longitude:norm360(base+(eastProjection<0?180:0))};
}
function angularDifference(a,b){const d=Math.abs(a-b)%360;return Math.min(d,360-d);}
module.exports={ascendantFromPlaneIntersection,analyticAscendant,correctedAnalyticAscendant,angularDifference};
