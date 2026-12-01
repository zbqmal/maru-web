"use client";

import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmptyState from "@/components/ui/empty-state";
import ErrorState from "@/components/ui/error-state";
import LoadingSpinner from "@/components/ui/loading-spinner";
import FeedMemberCard from "@/components/diary/feed-member-card";
import { useGroupDailyFeedQuery } from "@/hooks/use-group-daily-feed";
import { useDeleteDiaryPhotoMutation } from "@/hooks/use-diary-photos";
import { useCurrentUserQuery } from "@/hooks/use-current-user";

export interface GroupDailyFeedProps {
  groupId: string;
  date: string;
  totalQuestions: number;
  /** Card title. Defaults to today's wording used on the diary page. */
  title?: string;
  /** Description shown when nobody recorded on `date`. */
  emptyDescription?: string;
}

const GroupDailyFeed = ({
  groupId,
  date,
  totalQuestions,
  title = "오늘의 기록",
  emptyDescription = "멤버들의 오늘 기록이 여기에 나타나요.",
}: GroupDailyFeedProps) => {
  const { data, isLoading, isError, refetch } = useGroupDailyFeedQuery(groupId, date);
  const { data: currentUser } = useCurrentUserQuery();
  const deletePhotoMutation = useDeleteDiaryPhotoMutation(groupId, date);

  // Photo view URLs are presigned and expire after 15 minutes. If an image fails to
  // load (e.g. because its URL expired while the page was left open), refetch once to
  // obtain freshly signed URLs. Reset the guard whenever new feed data arrives so a
  // genuinely broken image doesn't trigger a refetch loop.
  const hasAttemptedPhotoRefetch = useRef(false);
  useEffect(() => {
    hasAttemptedPhotoRefetch.current = false;
  }, [data]);
  const handlePhotoLoadError = () => {
    if (hasAttemptedPhotoRefetch.current) return;
    hasAttemptedPhotoRefetch.current = true;
    void refetch();
  };

  return (
    <Card className="mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner label={`${title}을 불러오는 중...`} />
        ) : isError ? (
          <ErrorState
            description={`${title}을 불러오지 못했어요.`}
            onRetry={() => void refetch()}
          />
        ) : !data || data.members.length === 0 ? (
          <EmptyState
            icon="📝"
            title="아직 기록이 없어요"
            description={emptyDescription}
            className="py-10"
          />
        ) : (
          <ul aria-label={`${title} 목록`} className="flex flex-col gap-3">
            {data.members.map((memberEntry) => (
              <li key={memberEntry.userId}>
                <FeedMemberCard
                  memberEntry={memberEntry}
                  totalQuestions={totalQuestions}
                  canRemovePhotos={!!currentUser && memberEntry.userId === currentUser.id}
                  onRemovePhoto={(photoId) => {
                    if (!memberEntry.entry) return;
                    deletePhotoMutation.mutate({ diaryEntryId: memberEntry.entry.id, photoId });
                  }}
                  removingPhotoId={
                    deletePhotoMutation.isPending &&
                    deletePhotoMutation.variables?.diaryEntryId === memberEntry.entry?.id
                      ? deletePhotoMutation.variables.photoId
                      : null
                  }
                  onPhotoLoadError={handlePhotoLoadError}
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default GroupDailyFeed;
