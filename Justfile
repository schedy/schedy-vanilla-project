set dotenv-load


default:
	just --list

build-image:
    yarn install && podman build . -f project.dockerfile --target schedy-api-ge -t schedy-api-ge

push-image:
    podman push --tls-verify=false localhost/schedy-api-ge:latest 10.42.66.52/schedy-api-ge-lite:latest

send: 
	just build-image;
	just push-image;

create:
	if [ _$(podman image inspect schedy-api-ge --format "{{{{.Id}}") = _ ]; then just build-image; fi
	podman create --privileged --net=host -v './app:/project/app' -v './public:/project/public' --name schedy-api-ge schedy-api-ge rails s -p 3003

start:
	if [ _$(podman container inspect schedy-api-ge --format "{{{{.Id}}") = _ ]; then just create; fi
	podman start schedy-api-ge

destroy:
	podman rm -f schedy-api-ge

enter:
	podman exec -it schedy-api-ge bash

compile:
	podman exec -it schedy-api-ge bundle exec ./bin/dev
