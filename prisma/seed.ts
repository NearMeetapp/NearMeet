import { PrismaClient } from "@prisma/client";
import { hashString } from "../src/utils/crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding NearMeet database...\n");

  // ─── Organization & Workspace ───────────────────────────────────────────
  const org = await prisma.organization.upsert({
    where: { slug: "near-protocol" },
    update: {},
    create: {
      name: "NEAR Protocol",
      slug: "near-protocol",
      logoUrl: "/images/logo.svg",
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "core-team" } },
    update: {},
    create: {
      organizationId: org.id,
      name: "Core Team",
      slug: "core-team",
      description: "NEAR core engineering workspace",
    },
  });

  // ─── Users & Wallets ────────────────────────────────────────────────────
  const aliceWallet = await prisma.wallet.upsert({
    where: { address: "alice.testnet" },
    update: {},
    create: {
      address: "alice.testnet",
      provider: "MY_NEAR_WALLET",
      publicKey: "ed25519:AlicePublicKey123",
      isPrimary: true,
      lastConnected: new Date(),
    },
  });

  const bobWallet = await prisma.wallet.upsert({
    where: { address: "bob.testnet" },
    update: {},
    create: {
      address: "bob.testnet",
      provider: "SENDER",
      publicKey: "ed25519:BobPublicKey456",
      isPrimary: true,
      lastConnected: new Date(),
    },
  });

  const alice = await prisma.user.upsert({
    where: { id: "00000000-0000-4000-a000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-4000-a000-000000000001",
      wallets: { connect: { id: aliceWallet.id } },
      profile: {
        create: {
          displayName: "Alice NEAR",
          bio: "Web3 developer & meeting host",
          avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=alice",
          timezone: "America/New_York",
        },
      },
      preferences: {
        create: {
          defaultCameraEnabled: true,
          defaultMicEnabled: true,
          theme: "dark",
        },
      },
    },
  });

  const bob = await prisma.user.upsert({
    where: { id: "00000000-0000-4000-a000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-4000-a000-000000000002",
      wallets: { connect: { id: bobWallet.id } },
      profile: {
        create: {
          displayName: "Bob Builder",
          bio: "Full-stack NEAR engineer",
          avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=bob",
          timezone: "Europe/London",
        },
      },
      preferences: { create: {} },
    },
  });

  await prisma.wallet.update({
    where: { id: aliceWallet.id },
    data: { userId: alice.id },
  });
  await prisma.wallet.update({
    where: { id: bobWallet.id },
    data: { userId: bob.id },
  });

  // ─── Organization Members (Step 16) ─────────────────────────────────────
  await prisma.organizationMember.upsert({
    where: { organizationId_userId: { organizationId: org.id, userId: alice.id } },
    update: {},
    create: { organizationId: org.id, userId: alice.id, role: "OWNER", isFavorite: true },
  });
  await prisma.organizationMember.upsert({
    where: { organizationId_userId: { organizationId: org.id, userId: bob.id } },
    update: {},
    create: { organizationId: org.id, userId: bob.id, role: "MEMBER" },
  });

  await prisma.organizationSettings.upsert({
    where: { organizationId: org.id },
    update: {},
    create: { organizationId: org.id },
  });
  await prisma.organizationBranding.upsert({
    where: { organizationId: org.id },
    update: {},
    create: { organizationId: org.id, logoUrl: "/images/logo.svg" },
  });
  await prisma.storageQuota.upsert({
    where: { organizationId: org.id },
    update: {},
    create: { organizationId: org.id },
  });
  await prisma.meetingQuota.upsert({
    where: { organizationId: org.id },
    update: {},
    create: { organizationId: org.id },
  });
  await prisma.recordingQuota.upsert({
    where: { organizationId: org.id },
    update: {},
    create: { organizationId: org.id },
  });
  await prisma.aIQuota.upsert({
    where: { organizationId: org.id },
    update: {},
    create: { organizationId: org.id },
  });

  await prisma.userOrganizationContext.upsert({
    where: { userId: alice.id },
    update: { activeOrganizationId: org.id, activeWorkspaceId: workspace.id },
    create: {
      userId: alice.id,
      activeOrganizationId: org.id,
      activeWorkspaceId: workspace.id,
      recentOrganizationIds: [org.id],
    },
  });

  const engineering = await prisma.department.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "engineering" } },
    update: {},
    create: {
      organizationId: org.id,
      name: "Engineering",
      slug: "engineering",
      description: "Core engineering department",
      managerId: alice.id,
    },
  });

  await prisma.departmentMember.upsert({
    where: { departmentId_userId: { departmentId: engineering.id, userId: alice.id } },
    update: {},
    create: { departmentId: engineering.id, userId: alice.id, role: "MANAGER" },
  });

  const platformTeam = await prisma.team.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "platform" } },
    update: {},
    create: {
      organizationId: org.id,
      workspaceId: workspace.id,
      departmentId: engineering.id,
      name: "Platform Team",
      slug: "platform",
      visibility: "PUBLIC",
    },
  });

  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: platformTeam.id, userId: alice.id } },
    update: {},
    create: { teamId: platformTeam.id, userId: alice.id, role: "OWNER" },
  });

  const nearMeetProject = await prisma.project.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "nearmeet-v1" } },
    update: {},
    create: {
      organizationId: org.id,
      workspaceId: workspace.id,
      name: "NearMeet v1",
      slug: "nearmeet-v1",
      description: "Enterprise collaboration platform",
    },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: nearMeetProject.id, userId: alice.id } },
    update: {},
    create: { projectId: nearMeetProject.id, userId: alice.id, role: "OWNER" },
  });

  const welcomeAnnouncement = await prisma.announcement.findFirst({
    where: { organizationId: org.id, title: "Welcome to NearMeet Enterprise" },
  });
  if (!welcomeAnnouncement) {
    await prisma.announcement.create({
      data: {
        organizationId: org.id,
        title: "Welcome to NearMeet Enterprise",
        body: "Your organization workspace is ready. Explore the admin panel to configure teams, quotas, and branding.",
        scope: "ORGANIZATION",
        isPinned: true,
      },
    });
  }

  // ─── Workspace Members ──────────────────────────────────────────────────
  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: alice.id } },
    update: {},
    create: { workspaceId: workspace.id, userId: alice.id, role: "OWNER" },
  });
  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: bob.id } },
    update: {},
    create: { workspaceId: workspace.id, userId: bob.id, role: "MEMBER" },
  });

  // ─── Meetings ───────────────────────────────────────────────────────────
  const instantMeeting = await prisma.meeting.upsert({
    where: { code: "NEAR1-DEMO" },
    update: {},
    create: {
      code: "NEAR1-DEMO",
      creatorId: alice.id,
      workspaceId: workspace.id,
      name: "NEAR Protocol Standup",
      description: "Daily team sync on NEAR ecosystem updates",
      type: "INSTANT",
      status: "ACTIVE",
      visibility: "WORKSPACE",
      maxParticipants: 25,
      startedAt: new Date(),
      livekitRoomName: "near-standup-demo",
      livekitRoomSid: "RM_demo_standup_001",
      livekitCreatedAt: new Date(),
      settings: {
        create: {
          lobbyEnabled: true,
          recordingEnabled: false,
          chatEnabled: true,
          reactionsEnabled: true,
        },
      },
      hosts: {
        create: { userId: alice.id, role: "HOST" },
      },
      participants: {
        create: [
          {
            userId: alice.id,
            role: "HOST",
            status: "JOINED",
            joinedAt: new Date(),
            displayName: "Alice NEAR",
          },
          {
            userId: bob.id,
            role: "PARTICIPANT",
            status: "JOINED",
            joinedAt: new Date(),
            displayName: "Bob Builder",
          },
        ],
      },
      analytics: {
        create: {
          totalParticipants: 2,
          peakParticipants: 2,
          messagesSent: 5,
        },
      },
      chatRoom: { create: { name: "Standup Chat" } },
    },
    include: { chatRoom: true },
  });

  const scheduledMeeting = await prisma.meeting.upsert({
    where: { code: "PLAN2-WEEK" },
    update: {},
    create: {
      code: "PLAN2-WEEK",
      creatorId: alice.id,
      workspaceId: workspace.id,
      name: "Sprint Planning",
      description: "Bi-weekly sprint planning session",
      type: "SCHEDULED",
      status: "SCHEDULED",
      visibility: "PRIVATE",
      password: "near2026",
      maxParticipants: 50,
      scheduledAt: new Date(Date.now() + 86400000 * 2),
      settings: { create: { recordingEnabled: true, waitingRoom: true } },
      scheduledMeeting: {
        create: {
          scheduledAt: new Date(Date.now() + 86400000 * 2),
          timezone: "America/New_York",
          durationMin: 90,
        },
      },
      reminders: {
        create: [
          {
            remindAt: new Date(Date.now() + 86400000 * 2 - 3600000),
            channel: "email",
          },
        ],
      },
      hosts: { create: { userId: alice.id, role: "HOST" } },
    },
  });

  const recurringMeeting = await prisma.meeting.upsert({
    where: { code: "RECUR-MWEEK" },
    update: {},
    create: {
      code: "RECUR-MWEEK",
      creatorId: bob.id,
      name: "Weekly All-Hands",
      type: "RECURRING",
      status: "SCHEDULED",
      visibility: "PUBLIC",
      maxParticipants: 100,
      settings: { create: {} },
      recurringMeeting: {
        create: {
          pattern: "WEEKLY",
          interval: 1,
          daysOfWeek: [1],
          occurrences: 52,
        },
      },
      hosts: { create: { userId: bob.id, role: "HOST" } },
    },
  });

  // ─── Chat Messages ──────────────────────────────────────────────────────
  if (instantMeeting.chatRoom) {
    const welcomeContent = "Welcome everyone! Let's start the standup.";
    let msg1 = await prisma.chatMessage.findFirst({
      where: { chatRoomId: instantMeeting.chatRoom.id, content: welcomeContent },
    });
    if (!msg1) {
      msg1 = await prisma.chatMessage.create({
        data: {
          chatRoomId: instantMeeting.chatRoom.id,
          userId: alice.id,
          type: "TEXT",
          content: welcomeContent,
        },
      });
      await prisma.chatMessage.create({
        data: {
          chatRoomId: instantMeeting.chatRoom.id,
          userId: bob.id,
          type: "TEXT",
          content: "Thanks Alice! Ready to share updates.",
        },
      });
    }
    await prisma.messageReaction.upsert({
      where: { messageId_userId_emoji: { messageId: msg1.id, userId: bob.id, emoji: "👋" } },
      update: {},
      create: { messageId: msg1.id, userId: bob.id, emoji: "👋" },
    });
    await prisma.pinnedMessage.upsert({
      where: { messageId: msg1.id },
      update: {},
      create: { messageId: msg1.id, pinnedBy: alice.id },
    });
  }

  // ─── Invitations ────────────────────────────────────────────────────────
  const invitation = await prisma.invitation.upsert({
    where: { token: "00000000-seed-4000-a000-000000000001" },
    update: {},
    create: {
      token: "00000000-seed-4000-a000-000000000001",
      meetingId: scheduledMeeting.id,
      inviterId: alice.id,
      email: "guest@nearmeet.app",
      status: "SENT",
      message: "You're invited to our sprint planning session!",
      expiresAt: new Date(Date.now() + 86400000 * 7),
      invitationEmails: {
        create: {
          toEmail: "guest@nearmeet.app",
          subject: "Invitation: Sprint Planning — NearMeet",
          status: "DELIVERED",
          sentAt: new Date(),
        },
      },
    },
  });

  // ─── Notifications ──────────────────────────────────────────────────────
  await prisma.notification.createMany({
    data: [
      {
        userId: bob.id,
        type: "MEETING",
        title: "Meeting Started",
        message: "Alice started NEAR Protocol Standup",
        href: `/meeting/${instantMeeting.code}`,
      },
      {
        userId: alice.id,
        type: "INVITE",
        title: "Invitation Sent",
        message: `Invite sent to guest@nearmeet.app for Sprint Planning`,
        read: true,
        readAt: new Date(),
      },
    ],
  });

  // ─── On-Chain Meeting ───────────────────────────────────────────────────
  const meetingHash = await hashString(instantMeeting.id + instantMeeting.code);
  await prisma.onChainMeeting.upsert({
    where: { meetingId: instantMeeting.id },
    update: { meetingHash },
    create: {
      meetingId: instantMeeting.id,
      walletId: aliceWallet.id,
      network: "TESTNET",
      contractId: "nearmeet.testnet",
      meetingHash,
      verificationStatus: "CONFIRMED",
      verifiedAt: new Date(),
      transactionHash: "DemoTxHash123",
      blockHeight: BigInt(123456789),
    },
  });

  // ─── AI (Future) ────────────────────────────────────────────────────────
  await prisma.meetingSummary.create({
    data: {
      meetingId: instantMeeting.id,
      summary:
        "Team discussed NEAR wallet integration progress, LiveKit video pipeline, and upcoming mainnet deployment timeline.",
      summaryVersion: 1,
      modelName: "gpt-4o",
      promptTokens: 120,
      completionTokens: 30,
      totalTokens: 150,
      processingStatus: "COMPLETED",
    },
  });
  await prisma.meetingActionItem.createMany({
    data: [
      {
        meetingId: instantMeeting.id,
        title: "Complete wallet auth flow",
        assignee: "bob.testnet",
        dueDate: new Date(Date.now() + 86400000 * 3),
      },
      {
        meetingId: instantMeeting.id,
        title: "Deploy smart contract to testnet",
        assignee: "alice.testnet",
        completed: false,
      },
    ],
  });

  // ─── Analytics ──────────────────────────────────────────────────────────
  await prisma.dailyUsage.upsert({
    where: {
      userId_date: {
        userId: alice.id,
        date: new Date(new Date().toISOString().split("T")[0]!),
      },
    },
    update: { meetingsHosted: 2, minutesInMeeting: 45 },
    create: {
      userId: alice.id,
      date: new Date(new Date().toISOString().split("T")[0]!),
      meetingsHosted: 2,
      meetingsJoined: 1,
      minutesInMeeting: 45,
      messagesSent: 3,
    },
  });

  await prisma.meetingMetrics.create({
    data: {
      meetingId: instantMeeting.id,
      participantCount: 2,
      bitrate: 2500000,
      packetLoss: 0.01,
      latencyMs: 45,
    },
  });

  const aliceParticipant = await prisma.meetingParticipant.findFirst({
    where: { meetingId: instantMeeting.id, userId: alice.id },
  });
  const bobParticipant = await prisma.meetingParticipant.findFirst({
    where: { meetingId: instantMeeting.id, userId: bob.id },
  });

  await prisma.meetingEvent.createMany({
    data: [
      {
        meetingId: instantMeeting.id,
        userId: alice.id,
        participantId: aliceParticipant?.id,
        eventType: "JOINED",
        occurredAt: new Date(Date.now() - 3600000),
      },
      {
        meetingId: instantMeeting.id,
        userId: bob.id,
        participantId: bobParticipant?.id,
        eventType: "JOINED",
        occurredAt: new Date(Date.now() - 3500000),
      },
      {
        meetingId: instantMeeting.id,
        userId: alice.id,
        participantId: aliceParticipant?.id,
        eventType: "MUTED",
        metadata: { source: "user" },
      },
      {
        meetingId: instantMeeting.id,
        userId: bob.id,
        participantId: bobParticipant?.id,
        eventType: "CAMERA_ON",
      },
      {
        meetingId: instantMeeting.id,
        userId: alice.id,
        eventType: "RECORDING_STARTED",
        metadata: { recordingId: "demo-recording" },
      },
    ],
  });

  await prisma.meetingAIUsage.create({
    data: {
      meetingId: instantMeeting.id,
      userId: alice.id,
      type: "SUMMARY",
      modelName: "gpt-4o-mini",
      promptTokens: 120,
      completionTokens: 30,
      totalTokens: 150,
      processingStatus: "COMPLETED",
    },
  });

  await prisma.transcriptSegment.createMany({
    data: [
      {
        meetingId: instantMeeting.id,
        speakerLabel: "Alice NEAR",
        content: "Welcome everyone to the NEAR Protocol standup.",
        startMs: 0,
        endMs: 5000,
        language: "en",
        confidence: 0.95,
        chunkIndex: 0,
      },
      {
        meetingId: instantMeeting.id,
        speakerLabel: "Bob Builder",
        content: "Thanks Alice. I finished the smart contract integration.",
        startMs: 5000,
        endMs: 12000,
        language: "en",
        confidence: 0.92,
        chunkIndex: 1,
      },
    ],
  });

  await prisma.aISummaryVersion.upsert({
    where: {
      meetingId_version_format: {
        meetingId: instantMeeting.id,
        version: 1,
        format: "EXECUTIVE",
      },
    },
    update: {},
    create: {
      meetingId: instantMeeting.id,
      version: 1,
      format: "EXECUTIVE",
      executiveSummary: "Team synced on NEAR ecosystem updates and integration progress.",
      detailedSummary: "Alice opened the standup. Bob reported completion of smart contract work.",
      bulletSummary: "• Standup opened\n• Smart contract update\n• Next steps assigned",
      keyDecisions: ["Continue with testnet deployment"],
      highlights: ["Strong progress on Web3 integration"],
      risks: ["Timeline for mainnet review"],
      provider: "openai",
      modelName: "gpt-4o-mini",
      promptTokens: 120,
      completionTokens: 80,
      totalTokens: 200,
      processingStatus: "COMPLETED",
    },
  });

  await prisma.actionItem.create({
    data: {
      meetingId: instantMeeting.id,
      title: "Deploy contract to testnet",
      description: "Complete NEAR testnet deployment and verify sync",
      owner: "alice.testnet",
      priority: "HIGH",
      status: "OPEN",
      confidence: 0.85,
    },
  });

  await prisma.meetingInsight.create({
    data: {
      meetingId: instantMeeting.id,
      speakingTime: { "Alice NEAR": 45, "Bob Builder": 55 },
      participation: { "Alice NEAR": 45, "Bob Builder": 55 },
      topics: ["NEAR Protocol", "Smart contracts", "Standup"],
      keywords: ["near", "contract", "integration"],
      engagementScore: 78,
      meetingHealth: { score: 80, notes: "Balanced participation" },
    },
  });

  await prisma.aIUsageLog.create({
    data: {
      meetingId: instantMeeting.id,
      userId: alice.id,
      provider: "openai",
      modelName: "gpt-4o-mini",
      operation: "SUMMARY",
      promptTokens: 120,
      completionTokens: 30,
      totalTokens: 150,
      costUsd: 0.0001,
    },
  });

  await prisma.promptTemplate.upsert({
    where: { slug: "summary" },
    update: {},
    create: {
      slug: "summary",
      name: "Meeting Summary",
      category: "SUMMARY",
      versions: {
        create: {
          version: 1,
          content: "Generate structured meeting summary from transcript.",
          isActive: true,
        },
      },
    },
  });

  // ─── Step 17: AI Copilot ────────────────────────────────────────────────
  const copilotAgent = await prisma.aIAgent.upsert({
    where: { id: "00000000-c001-4000-a000-000000000001" },
    update: {},
    create: {
      id: "00000000-c001-4000-a000-000000000001",
      organizationId: org.id,
      name: "NearMeet Copilot",
      description: "Enterprise AI coworker with organizational memory",
      systemPrompt: "You are NearMeet Copilot, an intelligent enterprise assistant.",
      toolsJson: ["search_knowledge", "search_meetings", "lookup_tasks"],
      status: "ACTIVE",
    },
  });

  await prisma.workflow.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "post-meeting-automation" } },
    update: {},
    create: {
      organizationId: org.id,
      name: "Post-Meeting Automation",
      slug: "post-meeting-automation",
      description: "Generate summary, action items, and follow-up after meetings",
      triggerType: "meeting.ended",
      stepsJson: [
        { name: "Generate Summary", action: "ai.generate_summary" },
        { name: "Extract Action Items", action: "ai.extract_action_items" },
        { name: "Notify Participants", action: "notifications.notify_participants" },
      ],
      status: "ACTIVE",
      createdById: alice.id,
    },
  });

  let knowledgeSource = await prisma.knowledgeSource.findFirst({
    where: { organizationId: org.id, meetingId: instantMeeting.id },
  });
  if (!knowledgeSource) {
    knowledgeSource = await prisma.knowledgeSource.create({
      data: {
        organizationId: org.id,
        workspaceId: workspace.id,
        meetingId: instantMeeting.id,
        type: "MEETING",
        title: instantMeeting.name,
        indexedAt: new Date(),
      },
    });
  }

  const existingChunk = await prisma.knowledgeChunk.findFirst({
    where: { sourceId: knowledgeSource.id, chunkType: "SUMMARY" },
  });
  if (!existingChunk) {
    const chunk = await prisma.knowledgeChunk.create({
      data: {
        organizationId: org.id,
        sourceId: knowledgeSource.id,
        chunkIndex: 0,
        content:
          "Team discussed NEAR wallet integration, LiveKit pipeline, and testnet deployment timeline.",
        chunkType: "SUMMARY",
        keywords: ["near", "contract", "integration"],
        topics: ["NEAR Protocol", "Smart contracts"],
      },
    });
    await prisma.knowledgeEmbedding.create({
      data: {
        chunkId: chunk.id,
        provider: "MOCK",
        model: "mock-embedding-v1",
        dimensions: 384,
        vector: new Array(384).fill(0).map((_, i) => (i % 10) / 10),
      },
    });
  }

  await prisma.knowledgeRelation.upsert({
    where: { id: "00000000-c001-4000-a000-000000000002" },
    update: {},
    create: {
      id: "00000000-c001-4000-a000-000000000002",
      organizationId: org.id,
      sourceEntityType: "PERSON",
      sourceEntityId: alice.id,
      targetEntityType: "MEETING",
      targetEntityId: instantMeeting.id,
      relationType: "PARTICIPATED_IN",
      metadataJson: { displayName: "Alice NEAR" },
    },
  });

  const copilotConversation = await prisma.aIConversation.upsert({
    where: { id: "00000000-c001-4000-a000-000000000003" },
    update: {},
    create: {
      id: "00000000-c001-4000-a000-000000000003",
      organizationId: org.id,
      userId: alice.id,
      title: "NEAR standup recap",
      isPinned: true,
    },
  });

  const existingCopilotMsg = await prisma.aIMessage.findFirst({
    where: { conversationId: copilotConversation.id },
  });
  if (!existingCopilotMsg) {
    await prisma.aIMessage.createMany({
      data: [
        {
          conversationId: copilotConversation.id,
          role: "USER",
          content: "What were the key decisions in the standup?",
        },
        {
          conversationId: copilotConversation.id,
          role: "ASSISTANT",
          content:
            "The team decided to continue with testnet deployment and complete wallet auth integration.",
          citationsJson: [{ title: instantMeeting.name, snippet: "testnet deployment" }],
        },
      ],
    });
  }

  void copilotAgent;

  // ─── Step 18: Platform ────────────────────────────────────────────────────
  for (const code of [
    "read:organizations", "write:organizations", "read:meetings", "write:meetings",
    "read:users", "read:analytics", "read:ai", "write:webhooks",
  ]) {
    await prisma.oAuthScope.upsert({
      where: { code },
      update: {},
      create: { code, name: code.replace(":", " "), description: `Scope: ${code}` },
    });
  }

  await prisma.developerOrganization.upsert({
    where: { organizationId: org.id },
    update: {},
    create: { organizationId: org.id, displayName: "NEAR Protocol Developers", isVerified: true },
  });

  const oauthApp = await prisma.oAuthApplication.upsert({
    where: { clientId: "nm_client_seed_demo_app" },
    update: {},
    create: {
      clientId: "nm_client_seed_demo_app",
      clientSecret: "seed_secret_hash_placeholder",
      organizationId: org.id,
      ownerId: alice.id,
      name: "NearMeet Demo App",
      description: "Sample OAuth application for developer portal",
      redirectUris: ["http://localhost:3000/callback"],
      scopes: ["read:meetings", "read:organizations"],
    },
  });

  await prisma.developerApplication.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "demo-app" } },
    update: {},
    create: {
      organizationId: org.id,
      ownerId: alice.id,
      oauthAppId: oauthApp.id,
      name: "Demo Application",
      slug: "demo-app",
      description: "Sample developer application",
    },
  });

  const categories = [
    { slug: "ai", name: "AI", sortOrder: 1 },
    { slug: "automation", name: "Automation", sortOrder: 2 },
    { slug: "integrations", name: "Integrations", sortOrder: 7 },
  ];
  for (const cat of categories) {
    await prisma.marketplaceCategory.upsert({ where: { slug: cat.slug }, update: {}, create: cat });
  }

  for (const slug of ["github", "slack", "jira", "zapier", "webhook"]) {
    await prisma.integration.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        name: slug.charAt(0).toUpperCase() + slug.slice(1),
        provider: slug,
        description: `${slug} integration`,
      },
    });
  }

  let demoPlugin = await prisma.plugin.findUnique({ where: { slug: "meeting-insights" } });
  if (!demoPlugin) {
    demoPlugin = await prisma.plugin.create({
      data: {
        slug: "meeting-insights",
        name: "Meeting Insights",
        author: "NearMeet",
        category: "analytics",
        status: "PUBLISHED",
        manifestJson: { version: "1.0", permissions: ["read:meetings"], hooks: ["meeting.ended"] },
        permissions: ["read:meetings"],
      },
    });
    await prisma.pluginVersion.create({
      data: { pluginId: demoPlugin.id, version: "1.0.0", isLatest: true, changelog: "Initial release" },
    });
  }

  const aiCategory = await prisma.marketplaceCategory.findUniqueOrThrow({ where: { slug: "ai" } });
  if (!(await prisma.marketplaceListing.findFirst({ where: { pluginId: demoPlugin.id } }))) {
    await prisma.marketplaceListing.create({
      data: {
        pluginId: demoPlugin.id,
        categoryId: aiCategory.id,
        title: "Meeting Insights",
        summary: "Enhanced analytics and AI-powered meeting insights",
        isFeatured: true,
      },
    });
  }

  await prisma.platformSetting.upsert({
    where: { key: "api.rate_limit.default" },
    update: {},
    create: { key: "api.rate_limit.default", value: { perMinute: 60 } },
  });

  // ─── Step 19: Enterprise SaaS ───────────────────────────────────────────
  const { SAAS_PLANS } = await import("../src/lib/saas/plans");

  for (const [index, plan] of SAAS_PLANS.entries()) {
    const record = await prisma.subscriptionPlan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        tier: plan.tier,
        priceMonthlyCents: plan.priceMonthlyCents,
        priceYearlyCents: plan.priceYearlyCents,
        supportLevel: plan.supportLevel,
        limitsJson: plan.limits,
        featuresJson: plan.features,
        sortOrder: index,
      },
      create: {
        slug: plan.slug,
        name: plan.name,
        tier: plan.tier,
        priceMonthlyCents: plan.priceMonthlyCents,
        priceYearlyCents: plan.priceYearlyCents,
        supportLevel: plan.supportLevel,
        limitsJson: plan.limits,
        featuresJson: plan.features,
        sortOrder: index,
      },
    });

    for (const [key, enabled] of Object.entries(plan.features)) {
      await prisma.subscriptionFeature.upsert({
        where: { planId_featureKey: { planId: record.id, featureKey: key } },
        update: { enabled },
        create: { planId: record.id, featureKey: key, enabled },
      });
    }
  }

  const proPlan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { slug: "professional" } });
  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  await prisma.organizationSubscription.upsert({
    where: { organizationId: org.id },
    update: {},
    create: {
      organizationId: org.id,
      planId: proPlan.id,
      status: "ACTIVE",
      seatCount: 25,
      billingCycle: "monthly",
      currentPeriodEnd: periodEnd,
    },
  });

  await prisma.platformAdmin.upsert({
    where: { userId: alice.id },
    update: {},
    create: { userId: alice.id, role: "admin" },
  });

  const trialEnds = new Date();
  trialEnds.setDate(trialEnds.getDate() + 14);
  await prisma.trial.upsert({
    where: { id: "00000000-0000-4000-a000-000000000050" },
    update: {},
    create: {
      id: "00000000-0000-4000-a000-000000000050",
      organizationId: org.id,
      planTier: "PROFESSIONAL",
      endsAt: trialEnds,
    },
  });

  const existingInvoice = await prisma.invoice.findFirst({
    where: { organizationId: org.id, number: "INV-00001" },
  });
  if (!existingInvoice) {
    const invoice = await prisma.invoice.create({
      data: {
        organizationId: org.id,
        number: "INV-00001",
        amountCents: 4900,
        paidAt: new Date(),
      },
    });
    await prisma.invoiceItem.create({
      data: {
        invoiceId: invoice.id,
        organizationId: org.id,
        description: "Professional plan — monthly",
        amountCents: 4900,
        unitPriceCents: 4900,
      },
    });
    await prisma.payment.create({
      data: {
        organizationId: org.id,
        invoiceId: invoice.id,
        amountCents: 4900,
        status: "COMPLETED",
        provider: "manual",
        paidAt: new Date(),
      },
    });
  }

  const today = new Date(new Date().toISOString().split("T")[0]!);
  await prisma.organizationUsage.upsert({
    where: { organizationId_date: { organizationId: org.id, date: today } },
    update: { meetingMinutes: 120, aiTokens: 5000, apiRequests: 250 },
    create: {
      organizationId: org.id,
      date: today,
      meetingMinutes: 120,
      aiTokens: 5000,
      apiRequests: 250,
    },
  });

  await prisma.billingAddress.upsert({
    where: { id: "00000000-0000-4000-a000-000000000051" },
    update: {},
    create: {
      id: "00000000-0000-4000-a000-000000000051",
      organizationId: org.id,
      line1: "1 Blockchain Way",
      city: "San Francisco",
      state: "CA",
      postalCode: "94105",
      country: "US",
    },
  });

  // ─── Step 20: Global Cloud Infrastructure ───────────────────────────────
  const { CLOUD_REGIONS } = await import("../src/infrastructure/cloud/regions");
  for (const region of CLOUD_REGIONS) {
    await prisma.platformRegion.upsert({
      where: { code: region.code },
      update: { name: region.name, endpoint: region.endpoint, role: region.role, priority: region.priority },
      create: {
        code: region.code,
        name: region.name,
        endpoint: region.endpoint,
        role: region.role,
        priority: region.priority,
      },
    });
  }

  await prisma.runtimeConfiguration.upsert({
    where: { key: "maintenance_mode" },
    update: {},
    create: { key: "maintenance_mode", valueJson: { enabled: false }, description: "Platform maintenance mode" },
  });

  await prisma.runtimeConfiguration.upsert({
    where: { key: "read_only_mode" },
    update: {},
    create: { key: "read_only_mode", valueJson: { enabled: false }, description: "Emergency read-only mode" },
  });

  await prisma.storageBucket.upsert({
    where: { name: "nearmeet-default" },
    update: {},
    create: { name: "nearmeet-default", provider: "LOCAL" },
  });

  const emailWorker = await prisma.worker.upsert({
    where: { id: "00000000-0000-4000-a000-000000000060" },
    update: {},
    create: {
      id: "00000000-0000-4000-a000-000000000060",
      name: "email-worker",
      queue: "email",
      status: "IDLE",
      regionCode: "US_EAST",
    },
  });

  await prisma.deployment.upsert({
    where: { id: "00000000-0000-4000-a000-000000000061" },
    update: {},
    create: {
      id: "00000000-0000-4000-a000-000000000061",
      version: "0.1.0",
      environment: "development",
      strategy: "ROLLING",
      status: "SUCCEEDED",
      regionCode: "US_EAST",
      completedAt: new Date(),
    },
  });

  await prisma.metricSnapshot.create({
    data: { name: "platform.requests", value: 100, unit: "count" },
  }).catch(() => undefined);

  console.log(`   Cloud worker: ${emailWorker.name}`);

  // ─── Audit Log ──────────────────────────────────────────────────────────
  await prisma.auditLog.create({
    data: {
      userId: alice.id,
      action: "CREATE",
      entityType: "Meeting",
      entityId: instantMeeting.id,
      newValues: { code: instantMeeting.code, name: instantMeeting.name },
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: bob.id,
      meetingId: instantMeeting.id,
      action: "JOIN",
      description: "Bob joined NEAR Protocol Standup",
    },
  });

  console.log("✅ Seed complete!");
  console.log(`   Organization: ${org.name}`);
  console.log(`   Workspace:    ${workspace.name}`);
  console.log(`   Users:        ${alice.id}, ${bob.id}`);
  console.log(`   Wallets:      alice.testnet, bob.testnet`);
  console.log(`   Meetings:     ${instantMeeting.code}, ${scheduledMeeting.code}, ${recurringMeeting.code}`);
  console.log(`   Invitation:   ${invitation.id}`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
