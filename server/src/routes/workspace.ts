import type { Prisma } from '../generated/prisma/index.js';
import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { z } from 'zod';
import {
  DEFAULT_ACTIVE_NODE_ID,
  DEFAULT_TOPICS,
} from '../data/defaultWorkspace.js';
import { prisma } from '../lib/prisma.js';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/requireAuth.js';

const router = Router();

const topicNodeSchema: z.ZodType<unknown> = z.lazy(() =>
  z.discriminatedUnion('kind', [
    z.object({
      id: z.string().min(1),
      kind: z.literal('folder'),
      name: z.string().min(1),
      isExpanded: z.boolean(),
      children: z.array(topicNodeSchema),
    }),
    z
      .object({
        id: z.string().min(1),
        kind: z.literal('file'),
        fileType: z.enum(['learning', 'questions']),
        name: z.string().min(1),
        starred: z.boolean(),
        updatedAt: z.string(),
        metadata: z.object({
          status: z.enum([
            'Mastered',
            'In Progress',
            'Review Due',
            'Not Started',
          ]),
          language: z.string(),
          spacedRepetition: z.string(),
          priority: z.enum([
            'P0 · High Frequency',
            'P1 · Core Pattern',
            'P2 · Niche',
          ]),
        }),
      })
      .passthrough(),
  ])
);

const workspacePayloadSchema = z.object({
  topics: z.array(topicNodeSchema),
  activeNodeId: z.string(),
  sidebarOpen: z.boolean(),
});

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void fn(req, res, next).catch(next);
  };
}

function serializeWorkspace(record: {
  topics: Prisma.JsonValue;
  activeNodeId: string;
  sidebarOpen: boolean;
  updatedAt: Date;
}) {
  return {
    topics: record.topics,
    activeNodeId: record.activeNodeId,
    sidebarOpen: record.sidebarOpen,
    updatedAt: record.updatedAt.toISOString(),
  };
}

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = req.authUser!.id;

    let workspace = await prisma.workspace.findUnique({
      where: { userId },
    });

    if (!workspace) {
      workspace = await prisma.workspace.create({
        data: {
          userId,
          topics: DEFAULT_TOPICS,
          activeNodeId: DEFAULT_ACTIVE_NODE_ID,
          sidebarOpen: true,
        },
      });
    }

    res.status(200).json({ workspace: serializeWorkspace(workspace) });
  })
);

router.put(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const parsed = workspacePayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid workspace payload.',
      });
      return;
    }

    const userId = req.authUser!.id;
    const topicsJson = parsed.data.topics as Prisma.InputJsonValue;

    const workspace = await prisma.workspace.upsert({
      where: { userId },
      create: {
        userId,
        topics: topicsJson,
        activeNodeId: parsed.data.activeNodeId,
        sidebarOpen: parsed.data.sidebarOpen,
      },
      update: {
        topics: topicsJson,
        activeNodeId: parsed.data.activeNodeId,
        sidebarOpen: parsed.data.sidebarOpen,
      },
    });

    res.status(200).json({ workspace: serializeWorkspace(workspace) });
  })
);

router.post(
  '/reset',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = req.authUser!.id;

    const workspace = await prisma.workspace.upsert({
      where: { userId },
      create: {
        userId,
        topics: DEFAULT_TOPICS,
        activeNodeId: DEFAULT_ACTIVE_NODE_ID,
        sidebarOpen: true,
      },
      update: {
        topics: DEFAULT_TOPICS,
        activeNodeId: DEFAULT_ACTIVE_NODE_ID,
      },
    });

    res.status(200).json({ workspace: serializeWorkspace(workspace) });
  })
);

export default router;
