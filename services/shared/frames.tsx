import Image from 'next/image'

type Props = { src: string; alt?: string; className?: string; priority?: boolean; sizes?: string }

/** A picture of a workflow screen inside a phone. Give it a height or a width. */
export function PhoneFrame({ src, alt = '', className = '', priority, sizes = '300px' }: Props) {
  return (
    <div className={`aspect-[664/1484] rounded-[13%/6%] bg-gradient-to-br from-[#8b9492] via-[#2a3331] to-[#6d7674] p-[1.1%] shadow-[0_40px_70px_-24px_rgb(0_0_0/.55)] ${className}`}>
      <div className="relative size-full overflow-hidden rounded-[12.4%/5.6%] bg-black p-[2%]">
        <Image src={src} alt={alt} width={664} height={1484} sizes={sizes} preload={priority} className="size-full rounded-[11%/5%] object-cover" />
      </div>
    </div>
  )
}

/** A picture of a workflow screen inside a laptop. Give it a width. */
export function LaptopFrame({ src, alt = '', className = '', priority, sizes = '(min-width: 1024px) 640px, 90vw' }: Props) {
  return (
    <div className={className}>
      <div className="mx-[7%] rounded-t-[2%/3.2%] bg-[#0b1111] p-[1.2%] pb-[2%] shadow-[0_40px_80px_-24px_rgb(0_0_0/.55)] ring-1 ring-white/20">
        <Image src={src} alt={alt} width={1720} height={1052} sizes={sizes} preload={priority} className="w-full rounded-[.6%/1%]" />
      </div>
      <div className="relative h-3 rounded-b-[2rem] bg-gradient-to-b from-[#c9d1cf] to-[#767f7d] sm:h-3.5"><span className="absolute top-0 left-1/2 h-1/2 w-[14%] -translate-x-1/2 rounded-b-lg bg-black/25" /></div>
    </div>
  )
}
