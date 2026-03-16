FROM ruby:3.2.2 AS base
FROM base AS schedy-api-ge
RUN curl https://deb.nodesource.com/setup_20.x | bash
RUN curl https://dl.yarnpkg.com/debian/pubkey.gpg | apt-key add -
RUN echo "deb https://dl.yarnpkg.com/debian/ stable main" | tee /etc/apt/sources.list.d/yarn.list

RUN apt-get update && apt-get install -y nodejs yarn
RUN mkdir /project
WORKDIR /project
COPY app/    ./app/
COPY bin/    ./bin/
COPY db/     ./db/
COPY lib/    ./lib/
COPY public/ ./public/
COPY config/ ./config/
COPY vendor/ ./vendor/
COPY node_modules/ ./node_modules/
COPY esbuild.config.js ./esbuild.config.js
COPY Gemfile Gemfile.lock package.json package-lock.json Procfile.dev yarn.lock Rakefile config.ru  ./
RUN gem install bundler
RUN bundle install
RUN bundle exec ./bin/dev
ENTRYPOINT ["bundle", "exec"]
