import { beforeEach, describe, expect, test } from "bun:test";
import {
    clearStore,
    getAllFeedChannels,
    getChannelForFeed,
    getFeedForChannel,
    removeFeedChannel,
    setFeedChannel,
} from "./store.ts";

describe("feed store", () => {
    beforeEach(() => {
        clearStore();
    });

    test("maps a feed to a channel in both directions", () => {
        setFeedChannel(1, "channel-a");

        expect(getChannelForFeed(1)).toBe("channel-a");
        expect(getFeedForChannel("channel-a")).toBe(1);
    });

    test("overwrites an existing mapping for the same feed", () => {
        setFeedChannel(1, "channel-a");
        setFeedChannel(1, "channel-b");

        expect(getChannelForFeed(1)).toBe("channel-b");
        expect(getFeedForChannel("channel-b")).toBe(1);
    });

    test.each([
        {
            name: "removes the feed mapping when the channel is removed",
            setup: () => setFeedChannel(1, "channel-a"),
            removedChannel: "channel-a",
            expectedFeedId: 1,
            expectedChannel: undefined,
        },
        {
            name: "is a no-op for an unknown channel",
            setup: () => setFeedChannel(1, "channel-a"),
            removedChannel: "channel-b",
            expectedFeedId: 1,
            expectedChannel: "channel-a",
        },
    ])(
        "$name",
        ({ setup, removedChannel, expectedFeedId, expectedChannel }) => {
            setup();
            removeFeedChannel(removedChannel);

            expect(getChannelForFeed(expectedFeedId)).toBe(expectedChannel);
            expect(getFeedForChannel(removedChannel)).toBeUndefined();
        },
    );

    test("returns a copy of the feed-channel mappings", () => {
        setFeedChannel(1, "channel-a");

        const copy = getAllFeedChannels();
        copy.set(2, "channel-b");

        expect(getChannelForFeed(2)).toBeUndefined();
        expect([...getAllFeedChannels()]).toEqual([[1, "channel-a"]]);
    });

    test("clearStore removes all mappings", () => {
        setFeedChannel(1, "channel-a");
        setFeedChannel(2, "channel-b");

        clearStore();

        expect(getChannelForFeed(1)).toBeUndefined();
        expect(getChannelForFeed(2)).toBeUndefined();
        expect(getFeedForChannel("channel-a")).toBeUndefined();
        expect(getFeedForChannel("channel-b")).toBeUndefined();
        expect(getAllFeedChannels().size).toBe(0);
    });
});
