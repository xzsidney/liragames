import { AnimatePresence, motion } from 'framer-motion';

export interface RefugeStageProps {
  imageSrc: string;
  title: string;
}

export function RefugeStage({ imageSrc, title }: RefugeStageProps) {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-obsidian"
      aria-hidden="true"
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={imageSrc}
          src={imageSrc}
          alt={`Cenário do Refúgio: ${title}`}
          draggable={false}
          initial={{ opacity: 0.2 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.2 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.88] contrast-[1.05]"
        />
      </AnimatePresence>

      {/* Vinheta atmosférica para preservar contraste dos cards */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,8,15,0.66) 0%, rgba(6,8,15,0.14) 36%, rgba(6,8,15,0.22) 64%, rgba(6,8,15,0.88) 100%), radial-gradient(circle at center, transparent 42%, rgba(5,7,12,0.62) 100%)',
        }}
      />
    </div>
  );
}
