import { UserProfile } from '@clerk/nextjs';

export default function AccountPage() {
  return (
    <main className="mx-auto flex max-w-4xl justify-center px-4 py-10">
      <UserProfile />
    </main>
  );
}