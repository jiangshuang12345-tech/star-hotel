import { PrismaClient, Role, RoomStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
const db=new PrismaClient();
async function main(){
  const pwd=await bcrypt.hash('StarHotel@2026',12);
  await db.user.upsert({where:{username:'frontdesk'},update:{},create:{username:'frontdesk',name:'前台',role:Role.RECEPTION,passwordHash:pwd}});
  await db.user.upsert({where:{username:'owner'},update:{},create:{username:'owner',name:'商家',role:Role.OWNER,passwordHash:pwd}});
  const types=[]; for(const [name,capacity] of [['温馨大床房',2],['阳光双床房',4],['家庭套房',5]] as const) types.push(await db.roomType.upsert({where:{name},update:{},create:{name,capacity}}));
  for(let i=1;i<=12;i++){const t=types[i%3]; const number=`${Math.floor((i-1)/4)+2}0${(i-1)%4+1}`; await db.room.upsert({where:{number},update:{},create:{number,floor:number[0]+'楼',capacity:t.capacity,typeId:t.id,status:RoomStatus.CLEAN}})}
  for(const [key,value] of [['checkoutReminderMinutes','60'],['cleaningRiskMinutes','120'],['morningSummaryHour','8']]) await db.setting.upsert({where:{key},update:{},create:{key,value}});
}
main().finally(()=>db.$disconnect());
