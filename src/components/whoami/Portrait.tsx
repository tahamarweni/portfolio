'use client'
import ProfileCard from '@/components/reactbits/ProfileCard'
import { site } from '@/lib/site'

/** the operator file: a holographic, tilting card with the portrait; the button opens the CV */
export function Portrait() {
  return (
    <div className="mx-auto w-full max-w-[22rem]">
      <ProfileCard
        avatarUrl="/img/taha.webp"
        miniAvatarUrl="/icon.svg"
        name={site.name}
        title="Cloud security · DevSecOps"
        handle={site.handle}
        status="online"
        statusColor="#55a185"
        contactText="CV"
        onContactClick={() => window.open(site.cv, '_blank', 'noopener')}
        theme="dark"
        backdropColor="#15161b"
        radius={22}
        holo={0.65}
        glare={0.4}
        tiltStrength={10}
      />
    </div>
  )
}
