"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Circle } from "lucide-react";

import { formatRecordingDuration } from "@/utils/experience/recording-format";
import { useRecordingStatus } from "@/hooks/meeting/experience/use-recording";
import { RecordingIndicator as BaseRecordingIndicator } from "@/components/meeting/recording-indicator";

export const ExperienceRecordingIndicator = memo(function ExperienceRecordingIndicator({
  className,
}: {
  className?: string;
}) {
  const { isRecording, durationSecs } = useRecordingStatus();
  return (
    <BaseRecordingIndicator
      isRecording={isRecording}
      duration={formatRecordingDuration(durationSecs)}
      className={className}
    />
  );
});

export const RecordingBanner = memo(function RecordingBanner() {
  const { status, durationSecs } = useRecordingStatus();

  return (
    <AnimatePresence>
      {(status === "recording" || status === "starting") && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="pointer-events-none fixed inset-x-0 top-14 z-50 flex justify-center px-4"
          role="status"
          aria-live="assertive"
        >
          <div className="glass-control-bar flex items-center gap-2 rounded-full px-4 py-1.5 text-sm">
            <Circle className="h-2 w-2 animate-pulse fill-red-500 text-red-500" aria-hidden />
            Recording · {formatRecordingDuration(durationSecs)}
          </div>
        </motion.div>
      )}
      {status === "processing" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-x-0 top-14 z-50 flex justify-center px-4"
        >
          <div className="glass-control-bar rounded-full px-4 py-1.5 text-sm">
            Processing recording…
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
