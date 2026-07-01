"use client";

import { memo, useCallback, useState } from "react";
import { Volume2 } from "lucide-react";

import { SettingsField } from "@/components/meeting/experience/settings/settings-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMediaDevicesManager } from "@/hooks/meeting/media/use-media-devices";
import { useMediaStore } from "@/stores/media.store";
import { useSettingsStore } from "@/stores/settings.store";

export const AudioSettings = memo(function AudioSettings() {
  const patch = useSettingsStore((s) => s.patch);
  const noiseSuppression = useSettingsStore((s) => s.noiseSuppression);
  const echoCancellation = useSettingsStore((s) => s.echoCancellation);
  const autoGainControl = useSettingsStore((s) => s.autoGainControl);
  const micSensitivity = useSettingsStore((s) => s.micSensitivity);
  const inputVolume = useSettingsStore((s) => s.inputVolume);
  const outputVolume = useSettingsStore((s) => s.outputVolume);
  const micLevel = useMediaStore((s) => s.micLevel);
  const micState = useMediaStore((s) => s.micState);

  const { microphones, speakers, selectedMicrophoneId, selectedSpeakerId, switchMicrophone, setSelectedSpeaker } =
    useMediaDevicesManager();

  const [testingMic, setTestingMic] = useState(false);

  const testSpeaker = useCallback(() => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.value = (outputVolume / 100) * 0.1;
      osc.frequency.value = 440;
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      /* audio unavailable */
    }
  }, [outputVolume]);

  const testMic = useCallback(() => {
    setTestingMic(true);
    window.setTimeout(() => setTestingMic(false), 2000);
  }, []);

  const permissionStatus =
    micState === "enabled" ? "granted" : micState === "loading" ? "pending" : "unknown";

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label className="text-xs font-medium text-muted-foreground">Microphone</label>
        <Select
          value={selectedMicrophoneId ?? undefined}
          onValueChange={(v) => void switchMicrophone(v)}
        >
          <SelectTrigger aria-label="Select microphone">
            <SelectValue placeholder="Default microphone" />
          </SelectTrigger>
          <SelectContent>
            {microphones.map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>
                {d.label || `Mic ${d.deviceId.slice(0, 6)}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-muted-foreground">Speaker</label>
        <Select value={selectedSpeakerId ?? undefined} onValueChange={setSelectedSpeaker}>
          <SelectTrigger aria-label="Select speaker">
            <SelectValue placeholder="Default speaker" />
          </SelectTrigger>
          <SelectContent>
            {speakers.map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>
                {d.label || `Speaker ${d.deviceId.slice(0, 6)}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <SettingsField label="Noise suppression">
        <Switch checked={noiseSuppression} onCheckedChange={(v) => patch({ noiseSuppression: v })} />
      </SettingsField>
      <SettingsField label="Echo cancellation">
        <Switch checked={echoCancellation} onCheckedChange={(v) => patch({ echoCancellation: v })} />
      </SettingsField>
      <SettingsField label="Auto gain control">
        <Switch checked={autoGainControl} onCheckedChange={(v) => patch({ autoGainControl: v })} />
      </SettingsField>

      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Mic sensitivity</label>
        <Slider
          value={[micSensitivity]}
          min={0}
          max={100}
          step={1}
          onValueChange={([v]) => patch({ micSensitivity: v ?? 50 })}
          aria-label="Microphone sensitivity"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Input volume</label>
        <Slider
          value={[inputVolume]}
          min={0}
          max={100}
          step={1}
          onValueChange={([v]) => patch({ inputVolume: v ?? 100 })}
          aria-label="Input volume"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Output volume</label>
        <Slider
          value={[outputVolume]}
          min={0}
          max={100}
          step={1}
          onValueChange={([v]) => patch({ outputVolume: v ?? 100 })}
          aria-label="Output volume"
        />
      </div>

      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={testMic} aria-pressed={testingMic}>
          Test microphone
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={testSpeaker}>
          <Volume2 className="mr-1 h-4 w-4" aria-hidden />
          Test speaker
        </Button>
      </div>

      {testingMic && (
        <div className="h-2 overflow-hidden rounded-full bg-muted" aria-live="polite">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${Math.round(micLevel * 100)}%` }}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">Permission: {permissionStatus}</Badge>
      </div>
    </div>
  );
});
