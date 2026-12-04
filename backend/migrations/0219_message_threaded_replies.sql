-- True threaded replies for Chaosphere messages.
-- The API validates that a reply target belongs to the sender's conversation.
ALTER TABLE messages ADD COLUMN reply_to_message_id INTEGER REFERENCES messages(id) ON DELETE SET NULL;
