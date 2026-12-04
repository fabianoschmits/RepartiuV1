import {Guest} from '@/components/repartiu/Guest';
export default async function Page({params}:{params:Promise<{code:string}>}){return <Guest code={(await params).code}/>}
