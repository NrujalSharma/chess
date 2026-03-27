export class StockfishEngine {
  worker: Worker | null = null;
  onEvalChange: ((score: number) => void) | null = null;
  onBestMove: ((move: string) => void) | null = null;
  currentTurn: 'w' | 'b' = 'w';

  constructor() {
    this.worker = new Worker('/stockfish.js');
    this.worker.onmessage = this.handleMessage.bind(this);
    this.worker.postMessage('uci');
    this.worker.postMessage('isready');
  }

  handleMessage(e: MessageEvent) {
    const line = e.data;
    if (typeof line !== 'string') return;

    if (line.startsWith('info depth')) {
      const scoreMatch = line.match(/score cp (-?\d+)/);
      if (scoreMatch) {
         const score = parseInt(scoreMatch[1], 10);
         // UCI score is from side-to-move's perspective
         this.onEvalChange?.(this.currentTurn === 'w' ? score : -score);
      } else {
        const mateMatch = line.match(/score mate (-?\d+)/);
        if (mateMatch) {
          const mateIn = parseInt(mateMatch[1], 10);
          const mateScore = mateIn > 0 ? 10000 - mateIn : -10000 - mateIn;
          this.onEvalChange?.(this.currentTurn === 'w' ? mateScore : -mateScore);
        }
      }
    } else if (line.startsWith('bestmove')) {
      const match = line.match(/^bestmove\s([a-h][1-8][a-h][1-8][qrbn]?)/);
      if (match) {
        this.onBestMove?.(match[1]);
      }
    }
  }

  setDifficulty(level: number) {
    if (!this.worker) return;
    this.worker.postMessage(`setoption name Skill Level value ${level}`);
  }

  evaluatePosition(fen: string, turn: 'w' | 'b', depth = 12) {
    if (!this.worker) return;
    this.currentTurn = turn;
    this.worker.postMessage('stop');
    this.worker.postMessage(`position fen ${fen}`);
    this.worker.postMessage(`go depth ${depth}`);
  }

  findBestMove(fen: string, turn: 'w' | 'b', level: number) {
    if (!this.worker) return;
    this.currentTurn = turn;
    this.worker.postMessage('stop');
    this.setDifficulty(level);
    this.worker.postMessage(`position fen ${fen}`);
    // Adjust depth based on level for better scaling (level 5 = depth 5)
    this.worker.postMessage(`go depth ${Math.max(1, level)}`);
  }

  stop() {
    this.worker?.postMessage('stop');
  }

  quit() {
    this.worker?.postMessage('quit');
  }
}
