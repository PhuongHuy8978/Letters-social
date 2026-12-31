import test from "node:test";
import assert from "node:assert/strict";
import { getHashtags, matchesPostSearch } from "./hashtags.js";
import { initialPosts } from "../data/posts.js";

test("sample posts can be filtered by hashtag", () => {
  assert.deepEqual(initialPosts.filter(post => matchesPostSearch(post, " #REACT ")).map(post => post.id), [1, 2, 3, 4]);
  assert.deepEqual(initialPosts.filter(post => matchesPostSearch(post, "#doisong")).map(post => post.id), [5, 6]);
  assert.equal(matchesPostSearch(initialPosts[0], "#rea"), false);
});

test("plain search still matches author, content and tags", () => {
  assert.equal(matchesPostSearch(initialPosts[0], "Minh Anh"), true);
  assert.equal(matchesPostSearch(initialPosts[0], "bắt đầu"), true);
  assert.equal(matchesPostSearch(initialPosts[0], "laptrinh"), true);
  assert.equal(matchesPostSearch(initialPosts[0], "   "), true);
  assert.equal(matchesPostSearch(initialPosts[0], "#missing"), false);
});

test("new posts support inline Unicode hashtags and deduplication", () => {
  const post = { content: "Cùng học #React, #họctập! #REACT", hashtags: ["react"] };
  assert.deepEqual(getHashtags(post), ["react", "họctập"]);
  assert.equal(matchesPostSearch(post, "#HỌCTẬP".normalize("NFD")), true);
  assert.deepEqual(getHashtags({}), []);
});
