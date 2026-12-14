/** Native Webpack pre-loader: attest raw source bytes, do not alter them. */
const {createHash}=require('node:crypto');
module.exports=function(source){
 if(typeof this.mgRecordSourceDigest!=='function')throw Error('Studio source attestation hook unavailable');
 this.mgRecordSourceDigest(createHash('sha256').update(source).digest('hex'));
 return source;
};
module.exports.raw=true;
