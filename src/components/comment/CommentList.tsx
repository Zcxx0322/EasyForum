import { CommentItem, type CommentData } from "./CommentItem";

export interface NestedComment extends CommentData {
  replies?: NestedComment[];
}

interface CommentListProps {
  comments: NestedComment[];
  currentUserId?: string;
  postId: string;
  likedCommentIds?: string[];
  onReply: (comment: CommentData) => void;
  onLike: (commentId: string) => void;
  onEdit: (comment: CommentData) => void;
  onDelete: (commentId: string) => void;
}

function renderCommentTree(
  comments: NestedComment[],
  props: Omit<CommentListProps, "comments" | "postId" | "likedCommentIds"> & {
    likedCommentIds: Set<string>;
  },
  depth: number = 0
): React.ReactNode {
  return comments.map((comment) => (
    <div key={comment.id}>
      <CommentItem
        comment={comment}
        currentUserId={props.currentUserId}
        isLiked={props.likedCommentIds.has(comment.id)}
        depth={depth}
        onReply={props.onReply}
        onLike={props.onLike}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
      />
      {comment.replies && comment.replies.length > 0 && (
        <div className="border-l-2 border-zinc-100 dark:border-zinc-800">
          {renderCommentTree(comment.replies, props, depth + 1)}
        </div>
      )}
    </div>
  ));
}

export function CommentList({
  comments,
  currentUserId,
  postId: _postId,
  likedCommentIds = [],
  onReply,
  onLike,
  onEdit,
  onDelete,
}: CommentListProps) {
  const likedSet = new Set(likedCommentIds);

  if (!comments || comments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <svg
          className="h-14 w-14 text-zinc-300 dark:text-zinc-600 mb-3"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
          />
        </svg>
        <p className="text-sm font-medium text-zinc-400 dark:text-zinc-500">
          暂无回复
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {renderCommentTree(comments, {
        currentUserId,
        likedCommentIds: likedSet,
        onReply,
        onLike,
        onEdit,
        onDelete,
      })}
    </div>
  );
}
