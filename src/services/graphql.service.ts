import "server-only";

import { executeGraphQL } from "@/platform/graphql/executor";
import { GRAPHQL_SCHEMA } from "@/platform/graphql/schema";
import type { GraphQLRequest } from "@/platform/graphql/schema";
import type { PlatformAuthContext } from "@/types/platform.types";

export const graphqlService = {
  getSchema() {
    return GRAPHQL_SCHEMA;
  },

  async execute(auth: PlatformAuthContext, request: GraphQLRequest) {
    return executeGraphQL(auth, request);
  },
};
