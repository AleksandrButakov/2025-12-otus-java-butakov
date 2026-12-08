package ru.anbn.service;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import ru.anbn.domain.Message;

public interface DataStore {

    Mono<Message> saveMessage(Message message);

    Flux<Message> loadMessages(String roomId);
}
