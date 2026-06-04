import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const clubs = [
  { name: "Alexandra Club" },
  { name: "Bairnsdale Bridge Club" },
  { name: "Ballarat Bridge Club" },
  { name: "Bayside Bridge Club" },
  { name: "Beaumaris Bridge Association Inc" },
  { name: "Benalla Bridge Club" },
  { name: "Bendigo Bridge Club Inc" },
  { name: "Berwick Bridge Club Inc" },
  { name: "Bridge at Tivoli" },
  { name: "Bridge Fanatics" },
  { name: "Bridge@Blake" },
  { name: "Bright Bridge Club" },
  { name: "BWOnline Bridge Club" },
  { name: "Deniliquin Bridge Club" },
  { name: "Donald Bridge Club" },
  { name: "Echuca Bridge Club" },
  { name: "Euroa Bridge Club" },
  { name: "Frankston Bridge Club" },
  { name: "Gardenvale Bridge Club" },
  { name: "Geelong Bridge Club" },
  { name: "Kattery Bridge Club" },
  { name: "KLTC Bridge Club" },
  { name: "Knox Bridge Club" },
  { name: "Lyceum Club" },
  { name: "Macedon Ranges Bridge Club" },
  { name: "Maine Bridge Club" },
  { name: "MCC Bridge Club" },
  { name: "Melbourne Bridge Club" },
  { name: "Melton Bridge Club" },
  { name: "Mildura Bridge Club" },
  { name: "Mildura Workers Bridge Club" },
  { name: "Moonee Valley Bridge Club" },
  { name: "Mornington Bridge Club" },
  { name: "Nagambie Bridge Club" },
  { name: "Northern Bridge Club" },
  { name: "Ocean Grove Bridge Club" },
  { name: "OZ Bridge Club" },
  { name: "Patterson Lakes Bridge Club" },
  { name: "Paynesville Bridge Club" },
  { name: "Peninsula Bridge Club" },
  { name: "Phillip Island Bridge Club Inc" },
  { name: "RACV Bridge Club" },
  { name: "Royal South Yarra Club" },
  { name: "Rye Dromana Bridge Club" },
  { name: "Sale Bridge Club" },
  { name: "Sandhurst Bridge Academy" },
  { name: "Shepparton Bridge Club" },
  { name: "South Gippsland Bridge Club" },
  { name: "Sunbury Bridge Club" },
  { name: "The Quiet Club" },
  { name: "Theodor Herzl Social Club" },
  { name: "Torquay Bridge Club Inc" },
  { name: "Traralgon Bridge Club" },
  { name: "Tricks And Trumps" },
  { name: "U3A Knox Bridge Club" },
  { name: "Upwey Bridge Club" },
  { name: "Victorian Bridge Centre" },
  { name: "Wangaratta Bridge Club Inc" },
  { name: "Warrnambool Bridge Club" },
  { name: "Waverley Bridge Club Inc" },
  { name: "Whittlesea Bridge Club Inc" },
  { name: "Williamstown Bridge Club Inc" },
  { name: "Wodonga Bridge Club" },
  { name: "Yarra Valley Bridge Club" },
  { name: "Yarrawonga Bridge Club" },
]

async function main() {
  for (const club of clubs) {
    await prisma.club.upsert({
      where: { name: club.name },
      update: {},
      create: { name: club.name, suburb: "", state: "VIC", country: "Australia", approved: true },
    })
  }
  console.log('Seeded clubs')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
