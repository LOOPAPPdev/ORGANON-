import { Button, Eyebrow, Heading, Text } from "./polis-ui";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 p-8">
      <Eyebrow>ORGANON</Eyebrow>
      <Heading level={1}>Componentes POLIS no monorepo</Heading>
      <Text>
        Esta página usa @polis/ui e @polis/tokens, compartilhados a partir do
        submódulo POLIS.
      </Text>
      <div>
        <Button href="https://github.com/LOOPAPPdev/POLIS">Ver o POLIS</Button>
      </div>
    </main>
  );
}
