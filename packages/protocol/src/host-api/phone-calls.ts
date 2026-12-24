import {PendingAction} from '../index.ts';
import type {InvokeName} from './ipc.ts';

/**
 * Every call a phone paired with the desktop app may make; any other is refused, so a call added to the contract stays
 * out of reach until it's listed here. A phone reads, talks to agents, answers them and works with git and files in the
 * user's workspaces. What decides how far an agent may go, or what runs on the computer (approval policy, sandbox,
 * network, permission rules, credentials, MCP servers, skills, mods, bots' settings, folders, hooks, terminals), is
 * changed at the computer only. Calls in `ARGUMENT_CHECKS` are listed for some of their arguments only.
 */
const PHONE_CALLS = [
  // Settings and models
  'getSettings',
  'updateSettings',
  'settings',
  'getCatalog',
  'getProviders',
  'refreshCatalog',
  'updateModel',
  'selectModel',
  'getViewState',
  'setViewState',
  'mcp',
  'mcpCatalog',
  'skills',
  'skillSources',

  // Workspaces and projects
  'getWorkspace',
  'getWorkspaceChanges',
  'moveProject',
  'moveThreadToGroup',
  'moveWorktreesToGroup',
  'workspaceGroupImpact',
  'saveWorkspaceGroup',
  'deleteWorkspaceGroup',
  'openProjectOrchestrator',
  'newProjectOrchestrator',
  'getProjectIssues',
  'setThreadIssue',
  'projectTicketPlan',
  'validateProjectTicket',
  'projectCatchUp',
  'discoverProjectMemory',
  'cancelProjectDiscovery',
  'saveDiscoveredMemory',
  'dismissDiscoveredMemory',
  'replyProjectQuestions',
  'startProjectTask',
  'launchProjectTickets',
  'groupLinearIssues',
  'listRecentIssues',

  // Threads
  'newThread',
  'startThread',
  'createReviewThread',
  'openThread',
  'openOverview',
  'openBoard',
  'prefetchThread',
  'coverThread',
  'renameThread',
  'deleteThread',
  'forkThread',
  'rewindThread',
  'archiveThreads',
  'getSession',
  'threadEventsSince',
  'getEarlierThreadEvents',
  'searchThreads',
  'listProjectThreads',
  'markThreadsRead',
  'getThreadContext',
  'getAgentTranscript',
  'getCodeGuide',
  'getUsage',
  'getUsageHourly',

  // Messages and answers
  'send',
  'sendToThread',
  'sendMessage',
  'messageThread',
  'queueMessage',
  'queuedMessage',
  'setThreadActivity',
  'askBtw',
  'cancelBtw',
  'attachmentPreview',
  'attachmentImage',
  'attachmentText',
  'stagePendingPage',
  'stagePendingFile',
  'linkPreview',

  // Bots and schedules: using them, not setting them up
  'listBots',
  'muteBot',
  'setBotQueuePaused',
  'runBotRoutine',
  'listThreadRoutines',
  'saveThreadRoutine',
  'removeThreadRoutine',
  'runThreadRoutine',

  // Files
  'findFile',
  'readFile',
  'listDir',
  'searchCode',
  'searchFiles',
  'saveFile',
  'saveFileAsset',
  'createEntry',
  'renamePath',
  'duplicatePath',
  'deletePath',
  'listComments',
  'editComments',

  // Changes, git and pull requests
  'getReview',
  'saveReview',
  'generateReviewGuide',
  'startAgentReview',
  'stopAgentReview',
  'askReview',
  'getFileDiff',
  'getFileDiffs',
  'getGitState',
  'commitChanges',
  'getSharedChanges',
  'stageForAgent',
  'pushChanges',
  'pullChanges',
  'discardChanges',
  'getBranchLog',
  'getBranchPr',
  'postPrReview',
  'getStagedChanges',
  'getUnstagedChanges',
  'stagePaths',
  'unstagePaths',
  'commitStaged',
  'suggestCommitMessage',
  'getChecks',
  'createPullRequest',
  'suggestPullRequest',
  'resolvePrThread',
  'getConflicts',
  'resolveConflict',
  'finishConflicts',
  'abortConflicts',

  // Branches and worktrees
  'getWorktreeStatus',
  'getWorktreePrs',
  'createWorktree',
  'removeWorktree',
  'renameWorktree',
  'reorderWorktrees',
  'listBranches',
  'listLocalBranches',
  'listPullRequests',
  'listOutsideWorktrees',
  'fetchBranches',
  'checkoutLocal',
  'swapWithLocal',
  'syncWorktree',
  'syncCurrent',
  'pullCurrent',
  'checkDefaultBranch',
  'gitJob',
  'mergeWorktree',
  'mergeCurrent',
  'cloudPreviewUrl',

  // Memory, scratchpad, board and tasks
  'memoryFind',
  'memoryScopes',
  'memoryProposals',
  'memoryProposal',
  'memoryApprove',
  'memoryReject',
  'memoryApply',
  'memoryHistory',
  'memoryRevert',
  'memoryLearned',
  'memoryUndo',
  'memoryNotRelevant',
  'memoryCleanup',
  'listScratchpadPads',
  'getScratchpadPad',
  'upsertScratchpadPad',
  'deleteScratchpadPad',
  'readScratchpadEntries',
  'upsertScratchpadEntry',
  'appendScratchpadEntry',
  'deleteScratchpadEntry',
  'sendToBoard',
  'moveBoardCard',
  'approveBoardCard',
  'removeFromBoard',
  'todosSnapshot',
  'todosSync',
  'todosCreate',
  'todosUpdate',
  'todosDelete',
  'todosRunInLoop',
  'todosReply',
  'todosMoveThread',
  'todosUnlinkThread',
  'todosPostComment',

  // Mods the user already allowed on the computer
  'modsList',
  'modsUiList',
  'modsUiRender',
  'modsUiAction',
  'modsRpc',

  'previewFeedbackReport',
  'submitFeedback',
  'requestInterview',
] as const satisfies readonly InvokeName[];

const phoneCalls: ReadonlySet<string> = new Set(PHONE_CALLS);

const AT_COMPUTER = 'This can only be changed on your computer.';

/** Whether a value has no keys besides these. Listed keys, not refused ones, so a new setting starts out refused. */
const onlyHas = (value: unknown, keys: readonly string[]): boolean =>
  typeof value === 'object' &&
  value !== null &&
  Object.entries(value).every(
    ([key, v]) => v === undefined || keys.includes(key),
  );

const THREAD_SETTINGS: Readonly<Record<string, readonly string[]>> = {
  'settings.selectModel': ['type', 'modelId', 'threadId', 'effort', 'fast'],
  'settings.setThreadContext': ['type', 'threadId', 'contextLimit'],
  'settings.setThreadSubagentModel': ['type', 'threadId', 'modelId'],
  'settings.setThreadSubagentEffort': ['type', 'threadId', 'effort'],
  // Also takes a policy and network, which a phone can't change.
  'settings.setThreadAccess': ['type', 'threadId', 'effort', 'fast'],
  'settings.setTheme': ['type', 'theme'],
  'settings.setIconTheme': ['type', 'iconTheme'],
};

/** The action an approval request waits on; undefined when none waits under that id. */
export type PendingApproval = (requestId: string) => PendingAction | undefined;

/**
 * Whether approving this would change what only the computer may, so a phone can only decline it: the agent can propose
 * the same changes to settings, MCP servers, bots and workspaces that the calls above refuse. Moving a thread, starting
 * one, memory and the board stay answerable, as do commands, files, tools and questions.
 */
export function changesSetup(action: PendingAction): boolean {
  if (action.kind !== 'app') return false;
  const {proposal} = action;

  switch (proposal.domain) {
    case 'settings':
      return !allowedSettings(proposal.request);
    case 'mcp':
      return !['mcp.list', 'mcp.follow', 'mcp.unfollow'].includes(
        proposal.request.type,
      );
    case 'project':
      return proposal.action !== 'move';
    case 'bot':
      return true;
    case 'memory':
    case 'worktree':
    case 'thread':
    case 'board':
      return false;
  }
}

function allowedSettings(request: unknown): boolean {
  const type = (request as {type?: unknown} | undefined)?.type;

  return (
    typeof type === 'string' &&
    Object.hasOwn(THREAD_SETTINGS, type) &&
    onlyHas(request, THREAD_SETTINGS[type]!)
  );
}

/**
 * An answer to an approval is for that one request. `revised` is part of answering: it carries the answers to an agent's
 * questions and the edits a card offers (a worktree's branch, a thread's title), and the tool that asked checks it
 * against what it proposed. It's held to the same limits as the request, so an edit can't turn a harmless one into
 * another. `remember` would save rules that outlive the request, so it's refused.
 */
function checkMessage(msg: unknown, pending: PendingApproval): void {
  const {type, decision, remember, revised, requestId} = (msg ?? {}) as Record<
    string,
    unknown
  >;

  if (type !== 'approval.respond') return;
  if (remember !== undefined)
    throw new Error(
      'Rules for what to always allow can only be saved on your computer.',
    );
  if (decision !== 'approve') return;
  const action = pending(String(requestId));
  if (!action) throw new Error('This request is no longer waiting.');
  const edited = revised === undefined ? action : PendingAction.parse(revised);
  if (changesSetup(action) || changesSetup(edited))
    throw new Error('This change can only be approved on your computer.');
}

/** A phone attaches the files it sends; a path would have the computer read any file of its own. */
function checkAttachments(message: unknown): void {
  const attachments = (message as {attachments?: unknown} | undefined)
    ?.attachments;

  if (
    Array.isArray(attachments) &&
    attachments.some(a => typeof a === 'object' && a !== null && 'path' in a)
  )
    throw new Error("A phone can't attach files by their path.");
}

/** What a phone may choose for a thread it starts: not its policy, nor that nobody is there to answer. */
const START_THREAD = [
  'projectId',
  'id',
  'text',
  'attachments',
  'model',
  'effort',
  'contextLimit',
  'autoTitle',
];

const refuseUnless = (allowed: boolean): void => {
  if (!allowed) throw new Error(AT_COMPUTER);
};

/** Git's own folder, also as Windows spells it. */
const GIT_FOLDER = /(^|[\\/])(\.git|git~\d)[ .]*([\\/:]|$)/i;

/** Git runs commands its config and hooks name, so a phone that edits files can't write there. */
function checkPaths(args: readonly unknown[]): void {
  if (args.some(arg => typeof arg === 'string' && GIT_FOLDER.test(arg)))
    throw new Error("A phone can't change git's own files.");
}

const ARGUMENT_CHECKS: Partial<
  Record<
    (typeof PHONE_CALLS)[number],
    (args: readonly unknown[], pending: PendingApproval) => void
  >
> = {
  updateSettings: ([update]) =>
    refuseUnless(onlyHas(update, ['favoriteModels', 'autoPullDefaultBranch'])),
  settings: ([request]) => refuseUnless(allowedSettings(request)),
  // The picker's own controls; the rest says which key and endpoint a model connects with.
  updateModel: ([, update]) =>
    refuseUnless(onlyHas(update, ['effort', 'fast', 'contextLimit'])),
  mcp: ([request]) =>
    refuseUnless(
      (request as {type?: unknown} | undefined)?.type === 'mcp.list',
    ),
  send: ([msg], pending) => checkMessage(msg, pending),
  sendToThread: ([, msg], pending) => checkMessage(msg, pending),
  startThread: ([input]) => {
    refuseUnless(onlyHas(input, START_THREAD));
    checkAttachments(input);
  },
  sendMessage: ([message]) => checkAttachments(message),
  queueMessage: ([message]) => checkAttachments(message),
  messageThread: ([, message]) => checkAttachments(message),
  // A file's text may name the folder; only its path matters.
  saveFile: ([path]) => checkPaths([path]),
  saveFileAsset: ([path]) => checkPaths([path]),
  createEntry: checkPaths,
  renamePath: checkPaths,
  duplicatePath: checkPaths,
  deletePath: checkPaths,
};

/** Throws when a phone may not make this call, before anything on the host changes. */
export function checkPhoneCall(
  name: string,
  args: readonly unknown[],
  pending: PendingApproval,
): void {
  if (!phoneCalls.has(name))
    throw new Error(`${name} isn't available from a phone.`);
  ARGUMENT_CHECKS[name as (typeof PHONE_CALLS)[number]]?.(args, pending);
}
