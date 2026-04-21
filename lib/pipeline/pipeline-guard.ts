class PipelineGuardClass {
  private static instance: PipelineGuardClass;
  private isPipelineActive = false;
  private pipelineStack: string[] = [];
  private callLog: PipelineCall[] = [];
  private maxLogSize = 1000;
  private enforcementEnabled = true;

  private constructor() {}

  static getInstance(): PipelineGuardClass {
    if (!PipelineGuardClass.instance) {
      PipelineGuardClass.instance = new PipelineGuardClass();
    }
    return PipelineGuardClass.instance;
  }

  enable(): void {
    this.enforcementEnabled = true;
    console.log("[PipelineGuard] Enforcement enabled");
  }

  disable(): void {
    this.enforcementEnabled = false;
    console.log("[PipelineGuard] Enforcement disabled");
  }

  startPipeline(pipelineName: string): void {
    const call: PipelineCall = {
      id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: "pipeline_start",
      timestamp: new Date().toISOString(),
      name: pipelineName,
      stackTrace: new Error().stack,
    };
    this.callLog.push(call);
    this.trimLog();

    this.isPipelineActive = true;
    this.pipelineStack.push(pipelineName);

    console.log(`[PipelineGuard] Pipeline STARTED: ${pipelineName}`);
  }

  endPipeline(): void {
    if (this.pipelineStack.length === 0) {
      console.warn("[PipelineGuard] End called without start");
      return;
    }

    const pipelineName = this.pipelineStack.pop()!;
    const call: PipelineCall = {
      id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: "pipeline_end",
      timestamp: new Date().toISOString(),
      name: pipelineName,
    };
    this.callLog.push(call);
    this.trimLog();

    this.isPipelineActive = this.pipelineStack.length > 0;

    console.log(`[PipelineGuard] Pipeline ENDED: ${pipelineName}`);
  }

  assertPipeline(): void {
    if (!this.enforcementEnabled) return;

    if (!this.isPipelineActive) {
      const error = new Error(
        "[PipelineGuard] FORBIDDEN: AI call outside pipeline is not allowed. " +
        "All AI executions MUST go through runResearchPipeline(). " +
        "Direct AI calls are blocked for security and consistency.",
      );
      console.error(`[PipelineGuard] ${error.message}`);
      throw error;
    }
  }

  assertPipelineWithContext(context: string): void {
    if (!this.enforcementEnabled) return;

    if (!this.isPipelineActive) {
      const error = new Error(
        `[PipelineGuard] FORBIDDEN: ${context} attempted outside pipeline. ` +
        "All AI executions MUST go through runResearchPipeline().",
      );
      console.error(`[PipelineGuard] ${error.message}`);
      throw error;
    }
  }

  logCall(type: "agent" | "tool" | "llm", name: string, input?: unknown): void {
    if (!this.enforcementEnabled) return;

    const call: PipelineCall = {
      id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      timestamp: new Date().toISOString(),
      name,
      inputPreview: this.sanitizeInput(input),
      stackTrace: new Error().stack,
    };
    this.callLog.push(call);
    this.trimLog();
  }

  private sanitizeInput(input?: unknown): string {
    if (input === null || input === undefined) return "null";
    if (typeof input === "string") return input.slice(0, 100);
    if (typeof input === "number" || typeof input === "boolean") return String(input);
    try {
      return JSON.stringify(input).slice(0, 100);
    } catch {
      return "[unserializable]";
    }
  }

  private trimLog(): void {
    if (this.callLog.length > this.maxLogSize) {
      this.callLog = this.callLog.slice(-this.maxLogSize);
    }
  }

  isActive(): boolean {
    return this.isPipelineActive;
  }

  getStack(): string[] {
    return [...this.pipelineStack];
  }

  getCallLog(limit = 100): PipelineCall[] {
    return this.callLog.slice(-limit);
  }

  clearLog(): void {
    this.callLog = [];
  }

  getStats(): {
    totalCalls: number;
    pipelinesStarted: number;
    pipelinesCompleted: number;
    failedEnforcements: number;
  } {
    return {
      totalCalls: this.callLog.length,
      pipelinesStarted: this.callLog.filter((c) => c.type === "pipeline_start").length,
      pipelinesCompleted: this.callLog.filter((c) => c.type === "pipeline_end").length,
      failedEnforcements: 0,
    };
  }

  forceReset(): void {
    this.isPipelineActive = false;
    this.pipelineStack = [];
    console.log("[PipelineGuard] Force reset complete");
  }
}

export interface PipelineCall {
  id: string;
  type: string;
  timestamp: string;
  name: string;
  inputPreview?: string;
  stackTrace?: string;
}

export const PipelineGuard = PipelineGuardClass.getInstance();

export function assertPipeline(): void {
  PipelineGuard.assertPipeline();
}

export function assertPipelineWithContext(context: string): void {
  PipelineGuard.assertPipelineWithContext(context);
}

export function startPipeline(name: string): void {
  PipelineGuard.startPipeline(name);
}

export function endPipeline(): void {
  PipelineGuard.endPipeline();
}

export function disableEnforcement(): void {
  PipelineGuard.disable();
}

export function enableEnforcement(): void {
  PipelineGuard.enable();
}