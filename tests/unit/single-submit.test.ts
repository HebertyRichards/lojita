// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useSingleSubmit } from "@/hooks/useSingleSubmit";

it("BR-116: two clicks at the same instant act once", async () => {
  const answer = Promise.withResolvers<void>();
  const action = vi.fn((_name: string) => answer.promise);
  const { result } = renderHook(() => useSingleSubmit(action));

  await act(async () => {
    void result.current.submit("first");
    void result.current.submit("second");
  });

  expect(action.mock.calls).toEqual([["first"]]);
  expect(result.current.isSubmitting).toBe(true);

  await act(async () => answer.resolve());
  expect(result.current.isSubmitting).toBe(false);
});

it("BR-116: works again after a success and after an error", async () => {
  const action = vi
    .fn<() => Promise<void>>()
    .mockResolvedValueOnce()
    .mockRejectedValueOnce(new Error("refused"))
    .mockResolvedValueOnce();
  const { result } = renderHook(() => useSingleSubmit(action));

  await act(() => result.current.submit());
  await act(() => expect(result.current.submit()).rejects.toThrow("refused"));
  expect(result.current.isSubmitting).toBe(false);
  await act(() => result.current.submit());

  expect(action).toHaveBeenCalledTimes(3);
});
