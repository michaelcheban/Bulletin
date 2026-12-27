import type {Mark} from './nativeFormat';

export type VersionSnapshot={id:string;savedAt:number;marks:Mark[]};
export function saveVersion(versions:VersionSnapshot[]|undefined,marks:Mark[],savedAt=Date.now(),id:string=crypto.randomUUID()):VersionSnapshot[]{
  return [{id,savedAt,marks:structuredClone(marks)},...(versions??[])].slice(0,10);
}
export function versionToRestore(versions:VersionSnapshot[]|undefined,index:number):Mark[]|null{
  const snapshot=versions?.[index];
  return snapshot?structuredClone(snapshot.marks):null;
}
