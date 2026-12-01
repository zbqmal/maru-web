"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ApiError, getErrorMessage } from "@/lib/api/errors";
import { deleteAccount } from "@/lib/api/profile";
import { useActiveGroupStore } from "@/lib/store/active-group";

const toDeleteAccountErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    if (error.status === 401) return "비밀번호가 올바르지 않아요.";
    if (error.status === 429) return "시도가 너무 많아요. 잠시 후 다시 시도해 주세요.";
  }
  return getErrorMessage(error);
};

const DeleteAccountSection = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setActiveGroupId = useActiveGroupStore((state) => state.setActiveGroupId);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      setActiveGroupId(null);
      queryClient.clear();
      router.replace("/login");
      router.refresh();
    },
    onError: (mutationError) => {
      setError(toDeleteAccountErrorMessage(mutationError));
    },
  });

  const handleClose = () => {
    if (deleteMutation.isPending) return;
    setOpen(false);
    setPassword("");
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password) {
      setError("비밀번호를 입력해 주세요.");
      return;
    }
    setError(null);
    deleteMutation.mutate({ password });
  };

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle>계정 삭제</CardTitle>
        <CardDescription>
          계정을 삭제하면 내 기록과 사진이 모두 사라지며 되돌릴 수 없어요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
          계정 삭제하기
        </Button>
      </CardContent>

      <Dialog open={open} onClose={handleClose} titleId="delete-account-title">
        <DialogHeader>
          <DialogTitle id="delete-account-title">계정을 삭제할까요?</DialogTitle>
          <DialogClose onClose={handleClose} />
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          <DialogBody className="space-y-4">
            <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
              <li>내가 쓴 기록, 답변, 사진과 프로필 사진이 모두 삭제돼요.</li>
              <li>내가 리더인 그룹은 가장 먼저 가입한 멤버가 새 리더가 돼요.</li>
              <li>나 혼자 있는 그룹은 그룹 전체가 삭제돼요.</li>
              <li>삭제한 뒤에는 되돌릴 수 없어요.</li>
            </ul>
            <div className="space-y-1.5">
              <label
                htmlFor="delete-account-password"
                className="text-sm font-medium text-foreground"
              >
                확인을 위해 비밀번호를 입력해 주세요
              </label>
              <Input
                id="delete-account-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? "delete-account-error" : undefined}
                disabled={deleteMutation.isPending}
              />
            </div>
            {error && (
              <p id="delete-account-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </DialogBody>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={deleteMutation.isPending}
            >
              취소
            </Button>
            <Button type="submit" variant="destructive" disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "삭제 중..." : "계정 영구 삭제"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </Card>
  );
};

export default DeleteAccountSection;
