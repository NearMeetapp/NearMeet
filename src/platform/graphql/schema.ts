export const GRAPHQL_SCHEMA = `
type Organization {
  id: ID!
  name: String!
  slug: String!
}

type Meeting {
  id: ID!
  code: String!
  name: String!
  status: String!
}

type Query {
  organizations: [Organization!]!
  organization(id: ID!): Organization
  meetings(organizationId: ID): [Meeting!]!
  meeting(id: ID!): Meeting
}

type Mutation {
  ping: String!
}

type Subscription {
  _placeholder: String
}
`;

export type GraphQLRequest = {
  query: string;
  variables?: Record<string, unknown>;
  operationName?: string;
};
