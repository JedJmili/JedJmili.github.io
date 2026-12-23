import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";
import { AchievementGallery } from "./AchievementGallery";
import { TrophyRoom } from "./TrophyRoom";

export function Achievements() {
  return (
    <section id="achievements" className="relative py-24">
      <Container>
        <SectionHeading eyebrow="achievements" title="CTF Trophy Room"
          description="Select a competition to explore results and team photos." />
        <TrophyRoom />
        <AchievementGallery />
      </Container>
    </section>
  );
}
