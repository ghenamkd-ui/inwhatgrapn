import React from 'react';
import { Crown, Gamepad2, Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { ChessPiece, LiveInAppGameId } from '../types';

interface LiveGameSpectatorBoardProps {
  gameId: LiveInAppGameId;
  gameState: unknown;
}

const CHESS_GLYPHS: Record<string, string> = {
  wk: '♔',
  wq: '♕',
  wr: '♖',
  wb: '♗',
  wn: '♘',
  wp: '♙',
  bk: '♚',
  bq: '♛',
  br: '♜',
  bb: '♝',
  bn: '♞',
  bp: '♟',
};

const ONO_BG: Record<string, string> = {
  red: 'from-rose-500 to-red-700 border-rose-300',
  yellow: 'from-amber-400 to-yellow-600 border-amber-200',
  green: 'from-emerald-500 to-green-700 border-emerald-300',
  blue: 'from-sky-500 to-blue-700 border-sky-300',
  wild: 'from-zinc-800 via-indigo-900 to-zinc-950 border-zinc-400',
};

const ONO_LABEL: Record<string, { ar: string; en: string }> = {
  red: { ar: 'أحمر', en: 'Red' },
  yellow: { ar: 'أصفر', en: 'Yellow' },
  green: { ar: 'أخضر', en: 'Green' },
  blue: { ar: 'أزرق', en: 'Blue' },
};

const ONO_VALUE_SHORT: Record<string, string> = {
  skip: '⊘',
  reverse: '⇄',
  draw2: '+2',
  wild: '★',
  wild4: '+4',
};

export const LiveGameSpectatorBoard: React.FC<LiveGameSpectatorBoardProps> = ({
  gameId,
  gameState,
}) => {
  const { tr, language } = useLanguage();
  const data = (gameState && typeof gameState === 'object' ? gameState : null) as Record<string, any> | null;

  if (!data) {
    return (
      <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-zinc-900 to-slate-950 text-white gap-3 p-6 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
        <p className="text-sm font-bold">
          {tr('في انتظار بدء الحركة التالية من المذيع...', 'Waiting for live game board from host...')}
        </p>
      </div>
    );
  }

  // XO Spectator Board
  if (gameId === 'xo' && data.kind === 'xo' && Array.isArray(data.board)) {
    const board = data.board as Array<'X' | 'O' | null>;
    const winLine = Array.isArray(data.winningLine) ? (data.winningLine as number[]) : [];
    const stats = (data.stats || { xWins: 0, oWins: 0, draws: 0 }) as {
      xWins: number;
      oWins: number;
      draws: number;
    };
    const winner = data.winner as 'X' | 'O' | null;
    const isDraw = Boolean(data.isDraw);
    const turn = data.turn === 'O' ? 'O' : 'X';

    return (
      <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-slate-950 via-zinc-900 to-emerald-950/60 flex flex-col items-center justify-center gap-4 p-4 pt-14 pb-16">
        <div className="flex items-center gap-3 text-xs font-extrabold text-white">
          <span className="px-3 py-1 rounded-xl bg-emerald-600/30 border border-emerald-400/40 tabular-nums">
            X: {stats.xWins}
          </span>
          <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/15 tabular-nums">
            {tr('تعادل', 'Draw')}: {stats.draws}
          </span>
          <span className="px-3 py-1 rounded-xl bg-rose-600/30 border border-rose-400/40 tabular-nums">
            O: {stats.oWins}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 w-full max-w-[260px] aspect-square">
          {board.map((cell, idx) => {
            const isWin = winLine.includes(idx);
            return (
              <div
                key={idx}
                className={`rounded-2xl border-2 flex items-center justify-center text-4xl sm:text-5xl font-black transition ${
                  isWin
                    ? 'bg-emerald-500/30 border-emerald-400 shadow-lg shadow-emerald-500/20'
                    : 'bg-zinc-900/90 border-zinc-700'
                }`}
              >
                {cell === 'X' && <span className="text-emerald-400">X</span>}
                {cell === 'O' && <span className="text-rose-400">O</span>}
              </div>
            );
          })}
        </div>

        <div className="px-4 py-1.5 rounded-full bg-black/50 border border-white/15 text-xs font-extrabold text-white">
          {winner
            ? tr(`الفائز: ${winner}`, `Winner: ${winner}`)
            : isDraw
            ? tr('انتهت بالتعادل!', 'It is a Draw!')
            : tr(`الدور الآن: ${turn}`, `Turn: ${turn}`)}
        </div>
      </div>
    );
  }

  // ONO Spectator Table
  if (gameId === 'ono' && data.kind === 'ono') {
    const topCard = data.topCard as { color: string; value: string } | null;
    const activeColor = String(data.activeColor || 'blue');
    const players = Array.isArray(data.players)
      ? (data.players as Array<{
          id: string;
          nameAr: string;
          nameEn: string;
          isHuman: boolean;
          cardCount: number;
          calledOno?: boolean;
        }>)
      : [];
    const turnIndex = Number(data.turnIndex || 0);
    const direction = Number(data.direction || 1);
    const winnerId = data.winnerId as string | null;
    const statusNote = String(data.statusNote || '');
    const colorMeta = ONO_LABEL[activeColor] || { ar: activeColor, en: activeColor };
    const cardGrad = ONO_BG[topCard?.color || 'wild'] || ONO_BG.wild;
    const valLabel = topCard ? ONO_VALUE_SHORT[topCard.value] || String(topCard.value) : '?';
    const winnerObj = winnerId ? players.find((p) => p.id === winnerId) : null;

    return (
      <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-rose-950 via-zinc-900 to-indigo-950 flex flex-col items-center justify-center gap-4 p-4 pt-14 pb-16">
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-md">
          {players.map((p, idx) => {
            const isTurn = !winnerId && idx === turnIndex;
            const isWinner = winnerId === p.id;
            return (
              <div
                key={p.id}
                className={`px-3 py-1.5 rounded-2xl border text-xs font-extrabold flex items-center gap-2 transition ${
                  isWinner
                    ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                    : isTurn
                    ? 'bg-white text-zinc-950 border-white shadow-lg scale-105'
                    : 'bg-black/45 border-white/15 text-zinc-200'
                }`}
              >
                {isWinner && <Crown className="w-3.5 h-3.5 text-amber-300" />}
                <span>{language === 'ar' ? p.nameAr : p.nameEn}</span>
                <span className="px-1.5 py-0.5 rounded-lg bg-black/20 text-[10px] tabular-nums">
                  {p.cardCount}
                </span>
                {p.calledOno && (
                  <span className="px-1.5 py-0.5 rounded-lg bg-rose-600 text-white text-[9px]">ONO</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-5">
          <div className="w-24 h-36 rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-800 border-2 border-white/25 flex flex-col items-center justify-center text-white shadow-xl">
            <Gamepad2 className="w-7 h-7 text-rose-400 mb-1" />
            <span className="text-[11px] font-black tracking-widest">ONO</span>
            <span className="text-xs text-zinc-400 mt-1">{direction === 1 ? '↻' : '↺'}</span>
          </div>

          <div
            className={`w-28 h-40 rounded-2xl bg-gradient-to-br ${cardGrad} border-4 flex flex-col items-center justify-center text-white shadow-2xl`}
          >
            <span className="text-4xl font-black drop-shadow">{valLabel}</span>
            <span className="mt-2 px-2 py-0.5 rounded-full bg-black/30 text-[10px] font-bold">
              {tr(colorMeta.ar, colorMeta.en)}
            </span>
          </div>
        </div>

        <div className="px-4 py-1.5 rounded-full bg-black/55 border border-white/15 text-xs font-bold text-white text-center max-w-sm">
          {winnerObj
            ? tr(
                `فاز ${winnerObj.nameAr}!`,
                `${winnerObj.nameEn} won the round!`
              )
            : statusNote || tr(`اللون النشط: ${colorMeta.ar}`, `Active color: ${colorMeta.en}`)}
        </div>
      </div>
    );
  }

  // Chess Spectator Board
  if (gameId === 'chess' && data.kind === 'chess' && Array.isArray(data.board)) {
    const board = data.board as Array<ChessPiece | null>;
    const lastMove = data.lastMove as { from: number; to: number } | null;
    const turn = data.turn === 'b' ? 'b' : 'w';
    const status = String(data.status || 'playing');
    const winner = data.winner as 'w' | 'b' | 'draw' | null;
    const inCheck = Boolean(data.inCheck);

    return (
      <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-slate-950 via-zinc-900 to-emerald-950/50 flex flex-col items-center justify-center gap-3 p-3 pt-14 pb-16">
        <div className="w-full max-w-[330px] aspect-square grid grid-cols-8 rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-2xl">
          {board.map((piece, idx) => {
            const row = Math.floor(idx / 8);
            const col = idx % 8;
            const isLight = (row + col) % 2 === 0;
            const isLast = lastMove && (lastMove.from === idx || lastMove.to === idx);
            const glyph = piece ? CHESS_GLYPHS[`${piece.color}${piece.type}`] : '';
            return (
              <div
                key={idx}
                className={`flex items-center justify-center text-2xl sm:text-[28px] leading-none select-none ${
                  isLast
                    ? 'bg-amber-400/75'
                    : isLight
                    ? 'bg-amber-50'
                    : 'bg-emerald-800'
                }`}
              >
                <span
                  className={
                    piece?.color === 'w'
                      ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
                      : 'text-zinc-950 drop-shadow-[0_1px_1px_rgba(255,255,255,0.25)]'
                  }
                >
                  {glyph}
                </span>
              </div>
            );
          })}
        </div>

        <div className="px-4 py-1.5 rounded-full bg-black/60 border border-white/15 text-xs font-extrabold text-white">
          {status !== 'playing'
            ? winner === 'draw'
              ? tr('تعادل!', 'Draw!')
              : winner === 'w'
              ? tr('انتهت المباراة · فوز الأبيض', 'Game Over · White Wins')
              : tr('انتهت المباراة · فوز الأسود', 'Game Over · Black Wins')
            : inCheck
            ? tr(
                `كش! دور ${turn === 'w' ? 'الأبيض' : 'الأسود'}`,
                `Check! ${turn === 'w' ? 'White' : 'Black'} to move`
              )
            : tr(
                `دور ${turn === 'w' ? 'الأبيض' : 'الأسود'}`,
                `${turn === 'w' ? 'White' : 'Black'} to move`
              )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center bg-zinc-950 text-white gap-2 p-6 text-center">
      <Gamepad2 className="w-10 h-10 text-indigo-400" />
      <p className="text-sm font-bold">{tr('جاري عرض بث اللعبة المباشر...', 'Loading live game stream...')}</p>
    </div>
  );
};
