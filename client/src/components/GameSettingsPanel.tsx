import { motion } from 'framer-motion';
import type { GameSettings } from '@shared/types';
import { soundManager } from '../sounds';

interface GameSettingsPanelProps {
  settings: GameSettings;
  isHost: boolean;
  onUpdate: (settings: Partial<GameSettings>) => void;
}

interface ToggleProps {
  label: string;
  description: string;
  value: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}

function Toggle({ label, description, value, onChange, disabled }: ToggleProps) {
  return (
    <div className={`flex items-center justify-between py-2.5 ${disabled ? 'opacity-50' : ''}`}>
      <div className="flex-1 min-w-0 mr-3">
        <p className="font-game font-bold text-sm text-white">{label}</p>
        <p className="font-game text-[11px] text-white/40 leading-tight">{description}</p>
      </div>
      <button
        onClick={() => {
          if (!disabled) {
            soundManager.click();
            onChange(!value);
          }
        }}
        disabled={disabled}
        className={`relative w-11 h-6 rounded-full transition-colors ${
          value ? 'bg-uno-green/50' : 'bg-white/10'
        } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <motion.div
          className={`absolute top-0.5 w-5 h-5 rounded-full shadow ${
            value ? 'bg-uno-green' : 'bg-white/40'
          }`}
          animate={{ left: value ? '22px' : '2px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}

export default function GameSettingsPanel({ settings, isHost, onUpdate }: GameSettingsPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-5"
    >
      <h3 className="font-game font-bold text-white/50 text-xs uppercase tracking-wider mb-3">
        Game Rules
      </h3>

      <div className="divide-y divide-white/5">
        <Toggle
          label="Draw Stacking"
          description="Stack Draw 2 and Wild +4 cards"
          value={settings.drawStackRule}
          onChange={(val) => onUpdate({ drawStackRule: val })}
          disabled={!isHost}
        />
        <Toggle
          label="Force Play"
          description="Must play drawn card if possible"
          value={settings.forcePlay}
          onChange={(val) => onUpdate({ forcePlay: val })}
          disabled={!isHost}
        />
        <Toggle
          label="Seven Swap"
          description="Playing 7 swaps hands with another player"
          value={settings.sevenSwap}
          onChange={(val) => onUpdate({ sevenSwap: val })}
          disabled={!isHost}
        />
        <Toggle
          label="Jump In"
          description="Play matching card out of turn"
          value={settings.jumpIn}
          onChange={(val) => onUpdate({ jumpIn: val })}
          disabled={!isHost}
        />

        {/* Turn timer */}
        <div className={`py-2.5 ${!isHost ? 'opacity-50' : ''}`}>
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0 mr-3">
              <p className="font-game font-bold text-sm text-white">Turn Timer</p>
              <p className="font-game text-[11px] text-white/40">Time limit per turn</p>
            </div>
            <div className="flex items-center gap-2">
              {[0, 15, 30, 60].map((time) => (
                <button
                  key={time}
                  onClick={() => {
                    if (isHost) {
                      soundManager.click();
                      onUpdate({ turnTimeLimit: time });
                    }
                  }}
                  disabled={!isHost}
                  className={`px-2 py-1 rounded-md font-game text-[11px] font-bold transition-all ${
                    settings.turnTimeLimit === time
                      ? 'bg-uno-yellow/30 text-uno-yellow border border-uno-yellow/30'
                      : 'bg-white/5 text-white/40 hover:bg-white/10'
                  } ${!isHost ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {time === 0 ? 'Off' : `${time}s`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!isHost && (
        <p className="mt-3 text-center text-white/20 text-[10px] font-game">
          Only the host can change settings
        </p>
      )}
    </motion.div>
  );
}
