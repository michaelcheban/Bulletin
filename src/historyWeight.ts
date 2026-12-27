import type {Mark} from './nativeFormat';

export type WeightedEditSnapshot={bytes:string;marks:Mark[]};
const snapshotKeys=new WeakMap<object,string>();
let nextSnapshotKey=1;

export function historySnapshotKey(snapshot:WeightedEditSnapshot):string {
  let key=snapshotKeys.get(snapshot);
  if(!key){key=`snapshot-${nextSnapshotKey++}`;snapshotKeys.set(snapshot,key)}
  return key;
}

export function estimateEditSnapshotBytes(snapshot:WeightedEditSnapshot):number {
  let size=snapshot.bytes.length*2;
  for(const mark of snapshot.marks){
    size+=512+mark.text.length*2+(mark.name?.length??0)*2+(mark.imageName?.length??0)*2;
    size+=(mark.imageData?.length??0)*2+(mark.customFontData?.length??0)*2;
  }
  return size;
}
