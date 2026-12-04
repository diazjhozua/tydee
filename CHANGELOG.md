# Changelog

## [1.33.11](https://github.com/diazjhozua/tydee/compare/v1.33.10...v1.33.11) (2026-12-04)


### Bug Fixes

* **ci:** close Refs issues only for triage-or-higher authors ([3738c29](https://github.com/diazjhozua/tydee/commit/3738c29da32092cdf883df41871b43031c8e9e68))
* **ci:** close Refs issues only for triage-or-higher authors ([63df777](https://github.com/diazjhozua/tydee/commit/63df7771481514a140fa17e9c6c3220f8a02bd56)), closes [#79](https://github.com/diazjhozua/tydee/issues/79)

## [1.33.10](https://github.com/diazjhozua/tydee/compare/v1.33.9...v1.33.10) (2026-12-03)


### Bug Fixes

* **scripts:** keep dev secrets out of unlisted worktrees ([190a855](https://github.com/diazjhozua/tydee/commit/190a85511930f8e68ab12133545836b1285ef6df))
* **scripts:** refuse worktrees git does not list ([d4c4bb7](https://github.com/diazjhozua/tydee/commit/d4c4bb74b21288dedc669691a180cf8d39303299))

## [1.33.9](https://github.com/diazjhozua/tydee/compare/v1.33.8...v1.33.9) (2026-12-02)


### Bug Fixes

* **auth:** block next redirects that leave the app origin ([14496f4](https://github.com/diazjhozua/tydee/commit/14496f4bba0c0bdef36c5ff187a4299498d6f82a))

## [1.33.8](https://github.com/diazjhozua/tydee/compare/v1.33.7...v1.33.8) (2026-12-02)


### Bug Fixes

* **dev:** bind dev postgres to loopback and move its password to .env ([77eaa41](https://github.com/diazjhozua/tydee/commit/77eaa41bf4fd2b0097e1a586803cdd1e7e3aab4d))
* **dev:** bind dev postgres to loopback and read its password from .env ([7740fd2](https://github.com/diazjhozua/tydee/commit/7740fd23f87e514ebcba8434ec61ecdf8b27cf44))

## [1.33.7](https://github.com/diazjhozua/tydee/compare/v1.33.6...v1.33.7) (2026-11-27)


### Bug Fixes

* **api:** refuse cross-site requests to anonymous auth endpoints ([0a04021](https://github.com/diazjhozua/tydee/commit/0a040213b287bd4cb62e16fa624a9ac6d6620f73))
* **auth:** refuse cross-site and non-JSON requests to BFF auth routes ([c8326fd](https://github.com/diazjhozua/tydee/commit/c8326fd3af63a99e805364dc675d4f60981de3d5))
* **auth:** refuse cross-site requests to auth endpoints ([d338f85](https://github.com/diazjhozua/tydee/commit/d338f851bc0ea513268775a15aa20966cf8af779))

## [1.33.6](https://github.com/diazjhozua/tydee/compare/v1.33.5...v1.33.6) (2026-11-24)


### Bug Fixes

* **api:** skip login budget for over-length addresses ([dba610a](https://github.com/diazjhozua/tydee/commit/dba610a3f749c2f8d3b54cf7e563f4ae56b29484))
* **application:** bound auth email length at 256 ([d685400](https://github.com/diazjhozua/tydee/commit/d685400508ef8061997974a93960729a555c3cc9))
* **auth:** bound auth email length at 256 ([37bb048](https://github.com/diazjhozua/tydee/commit/37bb04800dc3c1ddf1a0f8191778f368a976e3e0))
* **client:** cap login, register and verify-email emails at 256 ([d9f123e](https://github.com/diazjhozua/tydee/commit/d9f123e0b97fa3b505bfc52dcb6ff71636fbd9dd))
* **client:** show forgot-password errors and cap email at 256 ([6b4644f](https://github.com/diazjhozua/tydee/commit/6b4644fc1fe5ddb2e664162c8a8e721b9386cefc))

## [1.33.5](https://github.com/diazjhozua/tydee/compare/v1.33.4...v1.33.5) (2026-11-22)


### Bug Fixes

* **auth:** make Admin:Emails authoritative on login and refresh ([55510a0](https://github.com/diazjhozua/tydee/commit/55510a036187b840364014308cd309c7385f32da))
* **auth:** make Admin:Emails authoritative on login and refresh ([8d43e1b](https://github.com/diazjhozua/tydee/commit/8d43e1b22d4cddd0240b861cabc460ec8b5f1b10))

## [1.33.4](https://github.com/diazjhozua/tydee/compare/v1.33.3...v1.33.4) (2026-11-21)


### Bug Fixes

* **api:** hide dependency details from anonymous health endpoint ([ced4e2e](https://github.com/diazjhozua/tydee/commit/ced4e2eb320beec58804a9378f07cebf7ef47011))
* **api:** hide dependency details from anonymous health endpoint ([458cd36](https://github.com/diazjhozua/tydee/commit/458cd36211840f5d44e41f8781904f3162f29da4))

## [1.33.3](https://github.com/diazjhozua/tydee/compare/v1.33.2...v1.33.3) (2026-11-21)


### Bug Fixes

* **client:** fit long amounts in the amount input ([e1afdd9](https://github.com/diazjhozua/tydee/commit/e1afdd971e48139de6d67857fc180442d4148711))
* **client:** fit long amounts in the amount input ([41535e3](https://github.com/diazjhozua/tydee/commit/41535e3222f5baec32128756f117affc28ad7927))

## [1.33.2](https://github.com/diazjhozua/tydee/compare/v1.33.1...v1.33.2) (2026-11-20)


### Bug Fixes

* **auth:** verify email with a code bound to the registering browser ([2320638](https://github.com/diazjhozua/tydee/commit/2320638062047192fb6017d0761c7f60096d59cc))
* **auth:** verify email with a code bound to the registering browser ([7ebfbe0](https://github.com/diazjhozua/tydee/commit/7ebfbe05a8b3aa2efa53569d34a5b2451cf770e1))
* **client:** verify email with a six-digit code ([f850e11](https://github.com/diazjhozua/tydee/commit/f850e110af362932e048b6cc390342b982679901))

## [1.33.1](https://github.com/diazjhozua/tydee/compare/v1.33.0...v1.33.1) (2026-11-19)


### Bug Fixes

* **auth:** answer every login and registration at equal cost ([24b6658](https://github.com/diazjhozua/tydee/commit/24b6658d4340cc7ed144378010c21d91f5a42702))
* **auth:** equalize auth response timing and state leaks ([67ac9a9](https://github.com/diazjhozua/tydee/commit/67ac9a93e1082bf0121724abfbb31c3ac27677f2))
* **auth:** queue account emails so every address does equal work ([709c92d](https://github.com/diazjhozua/tydee/commit/709c92de065416d69fbfc87f3ceec19037cacbdb))
* **auth:** refuse password reset on locked accounts ([f76e9e9](https://github.com/diazjhozua/tydee/commit/f76e9e987f0750a958136d6d8b22cef1091c24d1))

## [1.33.0](https://github.com/diazjhozua/tydee/compare/v1.32.4...v1.33.0) (2026-11-19)


### Features

* **client:** add unsynced-change count and sign-out confirm dialog ([102dc86](https://github.com/diazjhozua/tydee/commit/102dc865bbe4655dca05be199795af32fa32b144))
* **client:** ask before sign-out discards unsynced changes ([cdb3b89](https://github.com/diazjhozua/tydee/commit/cdb3b894342c81e712cbefc42ad294f103cbbd98))


### Bug Fixes

* **client:** drop queued writes and cached data when a session ends ([055c483](https://github.com/diazjhozua/tydee/commit/055c483cc7c0ac79bd688855cfe4966cd510d1fd))
* **client:** fail auth requests fast offline and clear queue on logout ([132a8b7](https://github.com/diazjhozua/tydee/commit/132a8b78f2ccf801e1d21a069c4257ea35f024aa))
* **client:** keep financial data and passwords out of offline storage ([c00ce3e](https://github.com/diazjhozua/tydee/commit/c00ce3e8018068b4de7d9151eacbf27ea196b31e))
* **client:** persist only queued writes, never query data ([a188bfa](https://github.com/diazjhozua/tydee/commit/a188bfaf1c063422a808ea9dc2d753fe196fd0ce))

## [1.32.4](https://github.com/diazjhozua/tydee/compare/v1.32.3...v1.32.4) (2026-11-19)


### Bug Fixes

* **auth:** keep sign-out pending until the server confirms it ([fc1be2a](https://github.com/diazjhozua/tydee/commit/fc1be2a2a4885891c98b8a0c961e35329a81a49b))
* **auth:** keep the session when the API cannot confirm sign-out ([e1e36f4](https://github.com/diazjhozua/tydee/commit/e1e36f4416ef75c7c2bff0f05bf2b78170a66942))
* **auth:** revoke before ending the local session ([edc43a7](https://github.com/diazjhozua/tydee/commit/edc43a7138e30618567710c28d6df858938fcd74))
* **client:** disable log out while offline on settings ([286ec0c](https://github.com/diazjhozua/tydee/commit/286ec0c7ea99abb994d3fa8ca564a3f3ca8b9771))
* **client:** disable sign-out while offline ([605deb5](https://github.com/diazjhozua/tydee/commit/605deb562a6bf5a3d96c0146c3bb3ea76eccf70a))
* **client:** keep signed in and say so when sign-out fails ([b3cb375](https://github.com/diazjhozua/tydee/commit/b3cb37565c9b621132769a7e262ab2fc205e1d58))

## [1.32.3](https://github.com/diazjhozua/tydee/compare/v1.32.2...v1.32.3) (2026-11-18)


### Bug Fixes

* **auth:** add trusted-network settings for the client address ([7eda62b](https://github.com/diazjhozua/tydee/commit/7eda62bcf6bc707345d0c753f01645c2dfbc0f77))
* **auth:** rate-limit per visitor behind the Cloudflare tunnel ([d89b5b0](https://github.com/diazjhozua/tydee/commit/d89b5b09de3a577477a3b91b0ca508bc2f2e649e))
* **auth:** read the visitor address from CF-Connecting-IP ([e337726](https://github.com/diazjhozua/tydee/commit/e337726ad8899642840c445597bec954f16b5def))
* **auth:** run the client address step before the rate limiter ([1504950](https://github.com/diazjhozua/tydee/commit/15049507930d4ac6ebac7d90439946fdada8d2e1))
* **client:** add the BFF helper that reads CF-Connecting-IP ([f19aa64](https://github.com/diazjhozua/tydee/commit/f19aa64298d305bf5c5f7fb9f54af968247a846d))
* **client:** forward the visitor address from session routes ([4dbe330](https://github.com/diazjhozua/tydee/commit/4dbe33049b0cf433ef38fe051b74a24faae4d469))
* **client:** forward the visitor address from signup routes ([1d2aa65](https://github.com/diazjhozua/tydee/commit/1d2aa65b21528b93e472e3562b3f3bf2d8b13b0f))

## [1.32.2](https://github.com/diazjhozua/tydee/compare/v1.32.1...v1.32.2) (2026-11-17)


### Bug Fixes

* **auth:** close refresh, login, and logout session races ([2698018](https://github.com/diazjhozua/tydee/commit/2698018b5d014706a936f7ce061728c7690616d8))

## [1.32.1](https://github.com/diazjhozua/tydee/compare/v1.32.0...v1.32.1) (2026-11-16)


### Bug Fixes

* **api:** add logout that ends every session ([7a0b347](https://github.com/diazjhozua/tydee/commit/7a0b34734258d49cd6d167a1457a1e8188a1d198))
* **api:** limit login attempts per account ([8f49277](https://github.com/diazjhozua/tydee/commit/8f492779ef5ed21a050da807b22885da6d882880))
* **auth:** remove failed-login lockout ([019dd4c](https://github.com/diazjhozua/tydee/commit/019dd4c3df742eb89f03a3d06d9ee3570b1dca4c))
* **auth:** remove failed-login lockout, end sessions on logout ([9262117](https://github.com/diazjhozua/tydee/commit/926211798d4034e7f4a26c98bb7fc0ca4ce77aad))
* **client:** clear the session on the server at logout ([7d2e190](https://github.com/diazjhozua/tydee/commit/7d2e190fe039b15954d35e0dba74ef0a895a6f89))
* **client:** tell a rate-limited login to wait ([b5e7c45](https://github.com/diazjhozua/tydee/commit/b5e7c45810215fac10e810b9f27ea0598cc2f84f))
* **client:** wait for an in-flight refresh before logout ([469a9c7](https://github.com/diazjhozua/tydee/commit/469a9c7ed11aad06a448af2c8392f246ddecef86))

## [1.32.0](https://github.com/diazjhozua/tydee/compare/v1.31.0...v1.32.0) (2026-11-16)


### Features

* **admin:** confirm before locking and show load errors ([6dde199](https://github.com/diazjhozua/tydee/commit/6dde199f2f37f6958c2055b2ae02a2398b090249))


### Bug Fixes

* **auth:** add persisted admin lock flag ([8205b4a](https://github.com/diazjhozua/tydee/commit/8205b4a4e1e92c42202b0258291f8607247f38b8))
* **auth:** end existing sessions when an admin locks a user ([a7e2d06](https://github.com/diazjhozua/tydee/commit/a7e2d06865937f25a9b8fe42fb4dc9a63010c489))
* **auth:** end sessions on admin lock and block self-lock ([2a73e9b](https://github.com/diazjhozua/tydee/commit/2a73e9b7b9591ec6b992011d22bd5b741f04ed28))
* **auth:** lock the user row in login, refresh, reset, and admin lock ([06e80ca](https://github.com/diazjhozua/tydee/commit/06e80cad43fdbe12e94423e9d3f8e69d1b9a9109))
* **auth:** reject locked users at login and refresh ([f5aab82](https://github.com/diazjhozua/tydee/commit/f5aab8296c9894e108a0d621620614d1e25496f4))
* **auth:** reject locked users on every request ([c00e412](https://github.com/diazjhozua/tydee/commit/c00e4125d6beecc91707112ad03c6cb8f375f040))

## [1.31.0](https://github.com/diazjhozua/tydee/compare/v1.30.0...v1.31.0) (2026-11-15)


### Features

* add credit card account type and card payments ([30321fb](https://github.com/diazjhozua/tydee/commit/30321fb5e6115569147235155614fa0f3f4549d5))
* **api:** add card payment create and delete ([9e5f6a4](https://github.com/diazjhozua/tydee/commit/9e5f6a41728311ed564a0689c19796d3e1f69ae9))
* **api:** add card statement and card payment activity ([465acd7](https://github.com/diazjhozua/tydee/commit/465acd7ca6fbf0c30e662915852008f9de7d8021))
* **api:** block archiving a credit card that has a balance ([3cf5e2a](https://github.com/diazjhozua/tydee/commit/3cf5e2a27d03e5a7c233d3e3a96a08ade4f490e5))
* **api:** enforce credit card allocation and transfer rules ([cbede99](https://github.com/diazjhozua/tydee/commit/cbede997e6842ccdf33f7e4a39cdf206f01e89bf))
* **client:** add card payment sheet ([82edda8](https://github.com/diazjhozua/tydee/commit/82edda81710941bc6d1857ca7f31bc7526c12f77))
* **client:** add card statement summary and sheet ([da70fbf](https://github.com/diazjhozua/tydee/commit/da70fbf8bc917d4a549d3282cac3622927da47b4))
* **client:** add credit card types, API, and card payment hooks ([a4fb4f1](https://github.com/diazjhozua/tydee/commit/a4fb4f1ba44c81372f120a3f3afd48a5f9ff8800))
* **client:** keep credit cards out of income and transfer pickers ([d08211d](https://github.com/diazjhozua/tydee/commit/d08211d22b6b003738f35d59c59da491376eb6c9))
* **client:** manage credit cards on the accounts page ([87a465b](https://github.com/diazjhozua/tydee/commit/87a465b51b9a85169c2e51ef4173fc2f97dfc0a9))
* **client:** show credit card rows on the dashboard ([e5cf80b](https://github.com/diazjhozua/tydee/commit/e5cf80b7958004d186365418dfb8b0be7cab7ad7))
* **db:** add card_payments table ([8684af2](https://github.com/diazjhozua/tydee/commit/8684af274f2dc9bdc1576e254b9b1506c7da4b0c))
* **domain:** add credit card account type and card payment entity ([6495614](https://github.com/diazjhozua/tydee/commit/64956141e346b3e1b1a68f0624d3f8f65c2804bd))


### Bug Fixes

* **client:** keep income allocation labels off the amount field ([1a86411](https://github.com/diazjhozua/tydee/commit/1a864118369e8ac961c2b2f8be1e8154f1492d53))
* **scripts:** stop linking node_modules into worktrees ([8c0d572](https://github.com/diazjhozua/tydee/commit/8c0d5729f04c1fbb81d4733b40cc2df863fa0284))

## [1.30.0](https://github.com/diazjhozua/tydee/compare/v1.29.0...v1.30.0) (2026-11-14)


### Features

* **scripts:** share client node_modules across worktrees ([7f7008b](https://github.com/diazjhozua/tydee/commit/7f7008bee14409fc2d76ee1a140683655f38b969))
* **scripts:** share client node_modules across worktrees ([47671a9](https://github.com/diazjhozua/tydee/commit/47671a99b5f8188f1c1cf3f6efeaff0f479f73f9))

## [1.29.0](https://github.com/diazjhozua/tydee/compare/v1.28.1...v1.29.0) (2026-11-13)


### Features

* **client:** explain header icons with tooltips ([5d7974a](https://github.com/diazjhozua/tydee/commit/5d7974a5448ba5816ec5926496f1934ed1d90fda))
* **client:** explain header icons with tooltips ([98f817f](https://github.com/diazjhozua/tydee/commit/98f817f9857cd4c92719fdba027d9cb2465a7424))


### Bug Fixes

* **hooks:** merge main and stop commit guard reading past pipes ([41fba7a](https://github.com/diazjhozua/tydee/commit/41fba7adae5a72d4d273ed22500148909953f66d))

## [1.28.1](https://github.com/diazjhozua/tydee/compare/v1.28.0...v1.28.1) (2026-11-13)


### Bug Fixes

* **ci:** close referenced issues on every push to main ([a5076bb](https://github.com/diazjhozua/tydee/commit/a5076bb9f0fab55c7a8c51a0b8370000e6e0b375))
* **ci:** close referenced issues on every push to main ([ef2b9ef](https://github.com/diazjhozua/tydee/commit/ef2b9efa090ab964a2bc2af3c6c37caabc26653f))

## [1.28.0](https://github.com/diazjhozua/tydee/compare/v1.27.0...v1.28.0) (2026-11-13)


### Features

* **client:** add give feedback button to app header ([5075298](https://github.com/diazjhozua/tydee/commit/5075298928f0c403225dc7e91d91d24f99c880b5))
* **client:** add give feedback button to app header ([73aef58](https://github.com/diazjhozua/tydee/commit/73aef588d02b4a885514c09812a082279740cf85))
* **client:** queue feedback offline for replay ([c691646](https://github.com/diazjhozua/tydee/commit/c69164634172b7cbc555d5dec992c252976277ec))

## [1.27.0](https://github.com/diazjhozua/tydee/compare/v1.26.0...v1.27.0) (2026-11-13)


### Features

* **client:** show log expense first when it is the default page ([16a5ddc](https://github.com/diazjhozua/tydee/commit/16a5ddc6fa5215ac8dc586d75df6ec2f7f16e559))
* **client:** show log expense first when it is the default page ([532b85e](https://github.com/diazjhozua/tydee/commit/532b85e2d5457ee25b06d05ffa6b7a0f6387a437))

## [1.26.0](https://github.com/diazjhozua/tydee/compare/v1.25.0...v1.26.0) (2026-11-12)


### Features

* **accounts:** add card variant with shared actions menu ([ca98610](https://github.com/diazjhozua/tydee/commit/ca9861015e40594e798bca2aaa43cf2c8ad316f3))
* **accounts:** show accounts in a grid on desktop ([4dd5e53](https://github.com/diazjhozua/tydee/commit/4dd5e5385f4b99020b47218be72420f3faaaf1a7))
* **dashboard:** add list and grid toggle for recent activity ([cf2a600](https://github.com/diazjhozua/tydee/commit/cf2a600f9e584c3db05523dea7b857a8773fbb61))
* **dashboard:** extract recent activity list with grid view ([93ebc68](https://github.com/diazjhozua/tydee/commit/93ebc68778ed9f3018dfe32f04e8aba7b706c930))
* **dashboard:** persist a view choice for recent activity ([9dd671d](https://github.com/diazjhozua/tydee/commit/9dd671d495683b458fbd572069e5e40af70c1e29))
* **hooks:** add md breakpoint hook ([a71297c](https://github.com/diazjhozua/tydee/commit/a71297cb11fcf8c974d04b9525d631a8b84c7096))
* **layout:** add desktop sidebar and widen app shell ([4742000](https://github.com/diazjhozua/tydee/commit/4742000338da13a5f90a6cdffc14a63a2d90d3a0))
* **layout:** add desktop sidebar and wider layout ([51d6afd](https://github.com/diazjhozua/tydee/commit/51d6afdbe37df8e2303c02036f27fa81ea162861))

## [1.25.0](https://github.com/diazjhozua/tydee/compare/v1.24.0...v1.25.0) (2026-11-11)


### Features

* **client:** add default page preference types ([cbaae3f](https://github.com/diazjhozua/tydee/commit/cbaae3f09dc9f789d4a04652a4c592f68c2df9f0))
* **client:** add the log expense page ([3f8c1b9](https://github.com/diazjhozua/tydee/commit/3f8c1b9d72c7da305de41a9004f1beb2efba0299))
* **client:** open the default page on entry ([56e2fd1](https://github.com/diazjhozua/tydee/commit/56e2fd1f7a3c76f72427e2d8e4d31c86a28396f3))
* **expenses:** filter the expense list by date ([bdb7eae](https://github.com/diazjhozua/tydee/commit/bdb7eae158d96fcad7a8feaeaa33a70f73e4c466))
* **users:** add default page preference ([d408e3e](https://github.com/diazjhozua/tydee/commit/d408e3ec121edf5501871af9df565d71cf3e0861))

## [1.24.0](https://github.com/diazjhozua/tydee/compare/v1.23.0...v1.24.0) (2026-11-11)


### Features

* **skills:** assign and type created issues ([ca99a8f](https://github.com/diazjhozua/tydee/commit/ca99a8f2a15a40570b390b5ecce1cfd7a894ad06))

## [1.23.0](https://github.com/diazjhozua/tydee/compare/v1.22.0...v1.23.0) (2026-11-11)


### Features

* **skills:** add create-issue skill ([e028c50](https://github.com/diazjhozua/tydee/commit/e028c508bf2eb1e1ec357291a67cecb92052aad8))

## [1.22.0](https://github.com/diazjhozua/tydee/compare/v1.21.0...v1.22.0) (2026-11-11)


### Features

* **ui:** add list and grid views to dashboard ([5cd6a3b](https://github.com/diazjhozua/tydee/commit/5cd6a3b988f129b874fb8bdfd55a883c14e74a11))


### Bug Fixes

* **build:** isolate dev output from production build ([fb9886d](https://github.com/diazjhozua/tydee/commit/fb9886d5aaa9f876dfd58dc43980f21245fb31c4))

## [1.21.0](https://github.com/diazjhozua/tydee/compare/v1.20.0...v1.21.0) (2026-11-10)


### Features

* **auth:** use password input on auth forms ([2643058](https://github.com/diazjhozua/tydee/commit/2643058e92b77dac424b0a7accb471e05adaf4a0))
* **ui:** add password input with visibility toggle ([73ece64](https://github.com/diazjhozua/tydee/commit/73ece647a058328f804d802295f8567b4c9c7054))

## [1.20.0](https://github.com/diazjhozua/tydee/compare/v1.19.1...v1.20.0) (2026-11-10)


### Features

* **client:** add a remember me option to the login form ([faf4984](https://github.com/diazjhozua/tydee/commit/faf4984208e0122ce3472d4260322d2067dafd41))
* **client:** add session cookie helper for the auth BFF ([0ba284f](https://github.com/diazjhozua/tydee/commit/0ba284f8f094d6b72898fa6cfe278a9543b3c174))
* **client:** keep the remember me choice across refresh ([3589b14](https://github.com/diazjhozua/tydee/commit/3589b145fcee49d69d3196fff7df435d66859003))


### Bug Fixes

* **client:** disable the service worker in development ([632341f](https://github.com/diazjhozua/tydee/commit/632341fb17c77caeffe58fd63ade48bc5804cf78))
* **client:** load the theme init script through next/script ([f15af3e](https://github.com/diazjhozua/tydee/commit/f15af3ed1e1da7ce25695ca261d65edb78847903))

## [1.19.1](https://github.com/diazjhozua/tydee/compare/v1.19.0...v1.19.1) (2026-11-06)


### Bug Fixes

* **web-client:** derive history availability without an effect ([fa2cd48](https://github.com/diazjhozua/tydee/commit/fa2cd489b069336101c78eef24f618fd0f7bcb9d))

## [1.19.0](https://github.com/diazjhozua/tydee/compare/v1.18.0...v1.19.0) (2026-10-13)


### Features

* **expenses:** carry the saved expense id through create and list ([31947f4](https://github.com/diazjhozua/tydee/commit/31947f4d67d6187b85c59afda2fa76f6d4766496))
* **recurring-expenses:** add create, update, archive and list handlers ([6475874](https://github.com/diazjhozua/tydee/commit/647587470616146f2fe8f581ae76fdedafa0b137))
* **recurring-expenses:** add the RecurringExpense domain model ([8ed1b96](https://github.com/diazjhozua/tydee/commit/8ed1b961effac04fb25f43081555376f4c51d589))
* **recurring-expenses:** expose the recurring expense API ([3d22b98](https://github.com/diazjhozua/tydee/commit/3d22b9812e3078c85c5eaef480d7470f0e606202))
* **recurring-expenses:** persist recurring expenses and link them to expenses ([e64c58f](https://github.com/diazjhozua/tydee/commit/e64c58f3d49978a89b6007f096ad89abc5303413))
* **web-client:** add an accounts page with the allocation template ([29aaca8](https://github.com/diazjhozua/tydee/commit/29aaca855ac1cf91f82b0a399198caa9e4a3c70b))
* **web-client:** add bottom navigation for home, accounts and saved ([f253114](https://github.com/diazjhozua/tydee/commit/f253114d84af926e85e64ce6d532d1f196603cf5))
* **web-client:** add the saved expenses page ([6a81de8](https://github.com/diazjhozua/tydee/commit/6a81de8a17d1df365b9d00a947ad1e01290d494e))
* **web-client:** apply a saved expense from the expense sheet ([d3b805e](https://github.com/diazjhozua/tydee/commit/d3b805e510a58ebfc940e6846bb1dd46105496cc))


### Bug Fixes

* **api:** return 400 instead of 500 for malformed requests ([27bcb21](https://github.com/diazjhozua/tydee/commit/27bcb217ff537ba57ef646ae2477f8e2dca9cf1f))
* **web-client:** replace next-themes with an in-app theme provider ([b0d120f](https://github.com/diazjhozua/tydee/commit/b0d120fc3d3e20a78a3151286b53de0c36eaa61b))

## [1.18.0](https://github.com/diazjhozua/tydee/compare/v1.17.0...v1.18.0) (2026-10-09)


### Features

* **admin:** add admin and suggestion API endpoints ([e832932](https://github.com/diazjhozua/tydee/commit/e832932b2f5c473645aa191c8d3f7e59a28d9530))
* **admin:** add admin dashboard, users and suggestions pages ([e8bca3a](https://github.com/diazjhozua/tydee/commit/e8bca3a3891efc3fe7abde0d74afec1a5e8232e7))
* **admin:** add admin flag, config allowlist and role claim ([7ebc4a5](https://github.com/diazjhozua/tydee/commit/7ebc4a5369279f5ecf7947ccec17b4e100da894f))
* **admin:** add migration for admin flag and suggestions table ([12e66f6](https://github.com/diazjhozua/tydee/commit/12e66f6e4340afa0277691422ababc6e5078e87d))
* **admin:** grant admin on login and expose isAdmin on me ([8b7421d](https://github.com/diazjhozua/tydee/commit/8b7421dea80f31adffe7b5903bfa703200e34e48))
* **auth:** add confirm password field to register and reset forms ([d6aa9cc](https://github.com/diazjhozua/tydee/commit/d6aa9ccda7e6f025a3145e17fd82061000506c91))
* **auth:** add confirm password to register and reset requests ([4826ebf](https://github.com/diazjhozua/tydee/commit/4826ebf17e0f417a1a86e1d4ea3b488fca9f8191))
* **suggestions:** add feedback submission UI in settings ([451bcf6](https://github.com/diazjhozua/tydee/commit/451bcf61a41bf29e2997fa92ae0eb7fe28d5402d))
* **suggestions:** add suggestion domain and handlers ([357c205](https://github.com/diazjhozua/tydee/commit/357c20583e6f3257ed53b02b33fd115b914e7968))

## [1.17.0](https://github.com/diazjhozua/tydee/compare/v1.16.0...v1.17.0) (2026-10-05)


### Features

* **accounts:** add food icon to account picker ([259a430](https://github.com/diazjhozua/tydee/commit/259a4308b4f4294ac197f8acf9e2390d1b0ef105))
* **accounts:** hide balances with an eye toggle ([f7d68d6](https://github.com/diazjhozua/tydee/commit/f7d68d64d3597714847525ed09432744258debd6))

## [1.16.0](https://github.com/diazjhozua/tydee/compare/v1.15.0...v1.16.0) (2026-10-05)


### Features

* **client:** generate PWA icons from one brand mark ([72a9f7e](https://github.com/diazjhozua/tydee/commit/72a9f7e1c3aa6b57a34822c63d2c81d3563603d3))
* **client:** guide users to install the PWA ([76842e4](https://github.com/diazjhozua/tydee/commit/76842e450235dd2d802d1d8dd4895d53b1257d1f))

## [1.15.0](https://github.com/diazjhozua/tydee/compare/v1.14.0...v1.15.0) (2026-09-25)


### Features

* **client:** add marketing landing page ([5687528](https://github.com/diazjhozua/tydee/commit/568752825c2f98fcb4b955e967f217a7b93ff0bf))
* **client:** index landing page in robots and sitemap ([ca7a8d4](https://github.com/diazjhozua/tydee/commit/ca7a8d4291a52f5ce44772d577c2090b175d8081))
* **client:** move app routes under /app ([44441dd](https://github.com/diazjhozua/tydee/commit/44441dd40f69a03358be23837c3bd28692f3c567))


### Bug Fixes

* **client:** route public shell and legal pages through landing and history ([03bc5ee](https://github.com/diazjhozua/tydee/commit/03bc5ee60eeb10283b7fe779bb37d5f4e6ecb9ab))

## [1.14.0](https://github.com/diazjhozua/tydee/compare/v1.13.4...v1.14.0) (2026-09-24)


### Features

* **client:** add cookie consent banner ([5ebf674](https://github.com/diazjhozua/tydee/commit/5ebf674768694176128fc1b15043e0441d900230))
* **client:** add public legal pages and shared footer ([d423e8a](https://github.com/diazjhozua/tydee/commit/d423e8a8021fb1a6fb5ca5cc491f482053e4aa9f))
* **client:** expose legal routes and centralize legal metadata ([c6fca10](https://github.com/diazjhozua/tydee/commit/c6fca1027931d5e41622d101e34291772ce780f4))
* **client:** link legal pages from settings and the auth screen ([23ef4be](https://github.com/diazjhozua/tydee/commit/23ef4be001c45d1f9bf7718563a9a0e183bdfd29))

## [1.13.4](https://github.com/diazjhozua/tydee/compare/v1.13.3...v1.13.4) (2026-09-08)


### Bug Fixes

* **docker:** copy editorconfig into build stage to honor analyzer severities ([ed9480f](https://github.com/diazjhozua/tydee/commit/ed9480f09449cfd3f841eb1f1056cda77603141a))

## [1.13.3](https://github.com/diazjhozua/tydee/compare/v1.13.2...v1.13.3) (2026-09-08)


### Bug Fixes

* **docker:** pin build sdk to 10.0.400 to stop analyzer drift ([4349c48](https://github.com/diazjhozua/tydee/commit/4349c4888f2c62969f6e5ea1200e34f8963355d1))

## [1.13.2](https://github.com/diazjhozua/tydee/compare/v1.13.1...v1.13.2) (2026-09-07)


### Bug Fixes

* **ci:** suppress sdk-drift CA rules in SharedKernel; drop stale azure deploy workflows ([cb0a3cb](https://github.com/diazjhozua/tydee/commit/cb0a3cbf86e9598ffc9475016e09acb5f150faaf))
* **contracts:** suppress CA1002 for dto list contracts ([a53ec46](https://github.com/diazjhozua/tydee/commit/a53ec46593b16bdb17f0b73f172a4db4f8050b43))

## [1.13.1](https://github.com/diazjhozua/tydee/compare/v1.13.0...v1.13.1) (2026-09-03)


### Bug Fixes

* **ci:** drop gha cache flags unsupported by docker driver ([1af6b9c](https://github.com/diazjhozua/tydee/commit/1af6b9c30b673bc234570e50b9b0d16e947554f8))

## [1.13.0](https://github.com/diazjhozua/tydee/compare/v1.12.0...v1.13.0) (2026-09-03)


### Features

* **deploy:** add dockerfiles and ghcr image build workflow ([ef76ddc](https://github.com/diazjhozua/tydee/commit/ef76ddc4b22d4733e87fe0538f867374ae04ec1b))
* **infrastructure:** regenerate migrations for postgres ([f5ebd96](https://github.com/diazjhozua/tydee/commit/f5ebd96fc24d7d7ada7e522340f1bf3a9e2bdf9e))
* **infrastructure:** register npgsql provider and use public schema ([9af6a98](https://github.com/diazjhozua/tydee/commit/9af6a98773cbdf6f7a21862c68d033fd6fdd0d9c))
* **infrastructure:** swap ef core and health check packages for postgres ([5603270](https://github.com/diazjhozua/tydee/commit/560327061a4df82da7e661bf0ea754f438483c97))

## [1.12.0](https://github.com/diazjhozua/tydee/compare/v1.11.0...v1.12.0) (2026-08-20)


### Features

* **web-api:** add account display order, icon, and color ([1e3b3d1](https://github.com/diazjhozua/tydee/commit/1e3b3d16df25303622a4689263f70a78ec8194fc))
* **web-client:** add account reorder/icon/color types, api, and hooks ([f446ce2](https://github.com/diazjhozua/tydee/commit/f446ce2b689080e7cc69c065a731775b83ab8473))
* **web-client:** allow editing and deleting expenses/incomes offline ([2d3a1c7](https://github.com/diazjhozua/tydee/commit/2d3a1c7816ba29bd9ef317dcd232ee05f2d4db74))
* **web-client:** let users reorder accounts and pick icon/color ([1d15296](https://github.com/diazjhozua/tydee/commit/1d15296ec4a946b557db52d65c60eb283863a730))
* **web-client:** queue expense and income edits/deletes while offline ([968fa28](https://github.com/diazjhozua/tydee/commit/968fa2855fba2f5e375622ec019aa038e8e61514))


### Bug Fixes

* **web-client:** disable serwist reload-on-online ([d747f64](https://github.com/diazjhozua/tydee/commit/d747f64f3311ba673c5fbca1dfae8144c9b3f6ef))

## [1.11.0](https://github.com/diazjhozua/tydee/compare/v1.10.0...v1.11.0) (2026-08-13)


### Features

* **web-api:** add db-free ping endpoint ([89afd4a](https://github.com/diazjhozua/tydee/commit/89afd4abe58a9a5487e89d7319e3a65f5ec2a285))
* **web-client:** add a service worker for offline installability ([385d6b9](https://github.com/diazjhozua/tydee/commit/385d6b95678f4aad7c542dcca4b0edfd96367d5b))
* **web-client:** persist the query cache and resume queued mutations ([76a4c17](https://github.com/diazjhozua/tydee/commit/76a4c174c7b09b3ba1f68f140f130b48f00193e1))
* **web-client:** queue expense and income entries while offline ([1f81c1c](https://github.com/diazjhozua/tydee/commit/1f81c1c883e1c6ec13b634432f7637b80317b259))
* **web-client:** show an offline banner and detect connectivity ([6517996](https://github.com/diazjhozua/tydee/commit/651799663b099bad8b2e083c4fd320f12acfaf7d))

## [1.10.0](https://github.com/diazjhozua/tydee/compare/v1.9.0...v1.10.0) (2026-08-11)


### Features

* expose the user's latest income ([c2efe9f](https://github.com/diazjhozua/tydee/commit/c2efe9f8986d2894ad5055e0f8369f25cc02144b))
* **web-client:** prefill a new income from the last one ([d618fea](https://github.com/diazjhozua/tydee/commit/d618feafd998be9d65ef29ed937a22430c120f18))

## [1.9.0](https://github.com/diazjhozua/tydee/compare/v1.8.0...v1.9.0) (2026-08-11)


### Features

* **web-client:** retry once and show a wake-up notice on cold starts ([57b51e1](https://github.com/diazjhozua/tydee/commit/57b51e17d42459eb690422568533d6f65fa97e7b))


### Bug Fixes

* **web-client:** answer a friendly 503 from the auth bff when the api is unreachable ([15532d2](https://github.com/diazjhozua/tydee/commit/15532d273ff967a0767161444c7506b735b16bf8))

## [1.8.0](https://github.com/diazjhozua/tydee/compare/v1.7.0...v1.8.0) (2026-08-08)


### Features

* **web-client:** show the app version in settings ([a38c60f](https://github.com/diazjhozua/tydee/commit/a38c60ffeeb7847368d23534f0c4a600056e7660))
* **web-client:** tap a category to filter recent activity ([c6e25bc](https://github.com/diazjhozua/tydee/commit/c6e25bc1b68729fef5481645589eec5e8a0bebb4))


### Bug Fixes

* **web-client:** pin the turbopack workspace root ([8615ff5](https://github.com/diazjhozua/tydee/commit/8615ff563edf815387f0d6bfa73da3b413be2cb5))

## [1.7.0](https://github.com/diazjhozua/tydee/compare/v1.6.0...v1.7.0) (2026-08-07)


### Features

* allow resending the verification email ([13d3134](https://github.com/diazjhozua/tydee/commit/13d31349b6fbe3fd6fb11a1fc8017594e1729afe))
* **application:** add transfers between accounts ([97d5144](https://github.com/diazjhozua/tydee/commit/97d5144389bca2873d8ec8e729a2405fcd84ef5f))
* **web-api:** expose transfer endpoints ([cf84435](https://github.com/diazjhozua/tydee/commit/cf84435c8b57d2308d38c92d7ba1a39040994ad3))
* **web-client:** give each spending category its own icon and color ([755a8bb](https://github.com/diazjhozua/tydee/commit/755a8bbf3c08fb5fb55a51f8f2850cb4c701014e))
* **web-client:** move money between accounts ([8cd9daa](https://github.com/diazjhozua/tydee/commit/8cd9daaae932adcd67a3bc528e72ee76a0cc2b73))
* **web-client:** offer a resend from the unverified login notice ([8ea59e9](https://github.com/diazjhozua/tydee/commit/8ea59e9917b555921469a546ba1bff691ed48860))

## [1.6.0](https://github.com/diazjhozua/tydee/compare/v1.5.0...v1.6.0) (2026-08-06)


### Features

* **application:** break monthly spending down by category ([f1eb9ee](https://github.com/diazjhozua/tydee/commit/f1eb9ee54ec9fa0b869d83c85ff63a33f2921db2))
* **web-client:** add a branded 404 page ([0890689](https://github.com/diazjhozua/tydee/commit/089068943bf00bafd826bfeb1b509b417930c9f0))
* **web-client:** add page metadata, robots, and sitemap ([fd0a434](https://github.com/diazjhozua/tydee/commit/fd0a43495169acfa413aa1753c05fcb4c16ae65e))
* **web-client:** make the app installable ([a982ada](https://github.com/diazjhozua/tydee/commit/a982ada2069016304cf6495302da88fb219fe721))
* **web-client:** show where the money went on home ([428a631](https://github.com/diazjhozua/tydee/commit/428a6315000a53bb186c80743b5752c1875cfc08))

## [1.5.0](https://github.com/diazjhozua/tydee/compare/v1.4.0...v1.5.0) (2026-08-06)


### Features

* **application:** add forgot and reset password flows ([6713528](https://github.com/diazjhozua/tydee/commit/6713528c407ac7492a0253c933453708b75b31f6))
* **web-api:** expose password reset endpoints ([2004417](https://github.com/diazjhozua/tydee/commit/2004417595f00e437c1990cb8280cc61f6a8b1d2))
* **web-client:** add forgot and reset password pages ([fd230d3](https://github.com/diazjhozua/tydee/commit/fd230d39b346ab4970378fcc6bffa1a39791e51e))

## [1.4.0](https://github.com/diazjhozua/tydee/compare/v1.3.0...v1.4.0) (2026-08-05)


### Features

* **application:** record balance adjustments against computed balances ([fd00ab9](https://github.com/diazjhozua/tydee/commit/fd00ab94b0a189ea814255163f784b0f3efa1aa8))
* **web-api:** add set-balance and delete-adjustment endpoints ([df25aa6](https://github.com/diazjhozua/tydee/commit/df25aa6b1764d3544a0b814f6b7834f3081d370c))
* **web-client:** set account balances from settings ([5e02a2d](https://github.com/diazjhozua/tydee/commit/5e02a2d1a645aca2ab6db38d5ee36191c715a428))
* **web-client:** show adjustments in the activity list ([04a40cc](https://github.com/diazjhozua/tydee/commit/04a40cc93920ccefc1b686ed343fc1096b60ffaf))

## [1.3.0](https://github.com/diazjhozua/tydee/compare/v1.2.0...v1.3.0) (2026-08-03)


### Features

* **application:** add expense categories and recent-source queries ([1f295f9](https://github.com/diazjhozua/tydee/commit/1f295f9e6ac2e1f8d45970e4e1012a1d15de1c07))
* **web-api:** expose category field and suggestion endpoints ([02d7992](https://github.com/diazjhozua/tydee/commit/02d7992715b79a6989a01daf087141f9133528d9))
* **web-client:** pick expense categories from chips ([704719e](https://github.com/diazjhozua/tydee/commit/704719edd29b342abc71dfcf7a19520bf33f5a3d))
* **web-client:** suggest past income sources ([872886a](https://github.com/diazjhozua/tydee/commit/872886a9fa9dc09e48d5e8ce880ec946e6f1b920))

## [1.2.0](https://github.com/diazjhozua/tydee/compare/v1.1.0...v1.2.0) (2026-08-01)


### Features

* **application:** add month filters and an income detail query ([ca90ab9](https://github.com/diazjhozua/tydee/commit/ca90ab996eefe28f53c15750e119803f69022791))
* show income allocation breakdown on the activity list ([f08b7b0](https://github.com/diazjhozua/tydee/commit/f08b7b0ffcb86857d4b35467c3b83271fbca09ef))
* **web-api:** expose income detail and month query params ([4984ad6](https://github.com/diazjhozua/tydee/commit/4984ad6d465f84d7e59ee5ea807ccc9237784957))
* **web-client:** add month picker to home ([f4377d9](https://github.com/diazjhozua/tydee/commit/f4377d9cecd04bb499fe035ef8a63e3aa4eb964e))
* **web-client:** open incomes in an editable sheet ([2429032](https://github.com/diazjhozua/tydee/commit/242903216b797d26f515485b84288e2ec55e3354))

## [1.1.0](https://github.com/diazjhozua/tydee/compare/v1.0.0...v1.1.0) (2026-07-31)


### Features

* **application:** lock accounts after repeated failed logins ([493a262](https://github.com/diazjhozua/tydee/commit/493a262c0121b453b3dd68010e42bab1b3e57945))
* **web-api:** rate limit auth endpoints and harden http responses ([ef88448](https://github.com/diazjhozua/tydee/commit/ef88448c21075773c487eb4da6cfe84734830646))

## 1.0.0 (2026-07-31)


### Features

* **application:** add account commands and list query with computed balances ([312cf6e](https://github.com/diazjhozua/tydee/commit/312cf6e49e50ff2bea7cf441d0adf8a0c4569460))
* **application:** add command handler plumbing and auth abstractions ([c438639](https://github.com/diazjhozua/tydee/commit/c43863991d8d33b7bfc84fa4ab26b67df18da96b))
* **application:** add dashboard query for balances, monthly spend, and recent activity ([1231026](https://github.com/diazjhozua/tydee/commit/12310260a6bee17fdb27995843dee6e7be308a50))
* **application:** add expense commands and paginated list query ([e182796](https://github.com/diazjhozua/tydee/commit/e182796125d6184cd5140a3067c0deee14839061))
* **application:** add income commands with allocation validation ([0ded6a5](https://github.com/diazjhozua/tydee/commit/0ded6a52b48413b9694df2a1ddf5232dd8653071))
* **application:** implement register, verify email, login, and refresh token ([d37d831](https://github.com/diazjhozua/tydee/commit/d37d83146894fa3069a921eb9eb5d484811b8b6f))
* **contracts:** add accounts, incomes, expenses, and dashboard DTOs ([902d5bb](https://github.com/diazjhozua/tydee/commit/902d5bb880533c230ef040fb1a013ad595a50686))
* **contracts:** add auth request/response DTOs ([c91b9f2](https://github.com/diazjhozua/tydee/commit/c91b9f26930b20533619bfdbb7c6698d5ef4c9b0))
* **domain:** add account, income, and expense entities with errors ([76616a9](https://github.com/diazjhozua/tydee/commit/76616a903af87f36d641a8930f15789894528fc5))
* **domain:** add user currency preference with migration ([83bfc4c](https://github.com/diazjhozua/tydee/commit/83bfc4cfef574ec9dc7c12b8a1675920bbbc326f))
* **domain:** add User with email verification and refresh token model ([1539acc](https://github.com/diazjhozua/tydee/commit/1539acc530be113d4437382cd5b07799c65084c0))
* **infrastructure:** add EF configurations and budgeting migration ([ccc5173](https://github.com/diazjhozua/tydee/commit/ccc51738ab4a73ff8ff7e7e1a30f1ae1f475a4e6))
* **infrastructure:** add EF Core context, entity configurations, and domain event dispatch ([f81a032](https://github.com/diazjhozua/tydee/commit/f81a0322cbd7e0386636728a5e31523bd1bf2d6d))
* **infrastructure:** add initial database migration for users and refresh tokens ([7ecc43d](https://github.com/diazjhozua/tydee/commit/7ecc43dc41ef75c0eeb954496af0994d0172f218))
* **infrastructure:** add JWT token provider and password hasher ([b41bb42](https://github.com/diazjhozua/tydee/commit/b41bb42353fe221e3e75515e333f31d00b463eeb))
* **infrastructure:** add MailKit SMTP email sender and DI wiring ([65e4480](https://github.com/diazjhozua/tydee/commit/65e4480d69e09ff5a6c56fda9ee05e140bdcfdf8))
* **infrastructure:** switch database from postgres to sql server ([40851a7](https://github.com/diazjhozua/tydee/commit/40851a785ec0adc85217b25ccc81bff61cd4111c))
* **shared-kernel:** add Result, Error, Entity, and domain event primitives ([4804980](https://github.com/diazjhozua/tydee/commit/48049804a61f3ee1866c0faa4b0864be63a580da))
* **web-api:** add accounts, incomes, expenses, and dashboard endpoints ([3820120](https://github.com/diazjhozua/tydee/commit/3820120782f2f31b8d15cab0fd283f9e174ca256))
* **web-api:** add profile endpoint and currency setting ([906c05c](https://github.com/diazjhozua/tydee/commit/906c05cd4ecc55a91211dd3602b9c7db66918ef2))
* **web-api:** wire up auth endpoints and middleware pipeline ([b1fab77](https://github.com/diazjhozua/tydee/commit/b1fab77822c682b1b4fdb6c52e12875ff29a25d7))
* **web-client:** add auth store, api client, and BFF auth routes ([1694789](https://github.com/diazjhozua/tydee/commit/1694789461d4c2dc06036f6e5ab9d473edccd355))
* **web-client:** add bottom sheet, money, and icon primitives ([9d84dc8](https://github.com/diazjhozua/tydee/commit/9d84dc82c8af0ca535f37dbcbb77c8c3d78654e2))
* **web-client:** add home, setup wizard, entry dialogs, and settings ([3a62ecf](https://github.com/diazjhozua/tydee/commit/3a62ecf7d27b40c87715a9c77e1f62b32e1f6e24))
* **web-client:** add login, register, and verify-email pages ([cfc5f0e](https://github.com/diazjhozua/tydee/commit/cfc5f0e5540e18583677a2a7574ec10a293cbe44))
* **web-client:** add typed api modules and query hooks ([7cb3f08](https://github.com/diazjhozua/tydee/commit/7cb3f08fcc50503a1f1bd021d1ad6023b9f5840c))
* **web-client:** move entry forms into bottom sheets ([bfd34e4](https://github.com/diazjhozua/tydee/commit/bfd34e4f419697a62f9a2ccd755b8cc1e138ee6b))
* **web-client:** redesign home, setup, and settings screens ([102ad4a](https://github.com/diazjhozua/tydee/commit/102ad4a6b102845b0f34255f6edfffaa14b5729e))
* **web-client:** refresh design tokens and add dark mode support ([3df5028](https://github.com/diazjhozua/tydee/commit/3df5028861984cf5f8355d2ccbdb1be4b7333e77))


### Bug Fixes

* **application:** insert refresh tokens through the DbSet ([d0199e8](https://github.com/diazjhozua/tydee/commit/d0199e8fbf181c1f121bba45c44d94ad949cd814))
* **web-api:** allow cross-origin requests from the web client ([bc4edff](https://github.com/diazjhozua/tydee/commit/bc4edffc52ff44c7559e5ff47b5070a018965767))
* **web-api:** apply migrations on startup in all environments ([f395981](https://github.com/diazjhozua/tydee/commit/f39598166fed91c4f5c3984abf01aacc65aa94d7))
* **web-client:** mark link-rendered buttons as non-native ([eba5c7e](https://github.com/diazjhozua/tydee/commit/eba5c7ea6c0a69c399ed6b0fc293f9ed22eb3a18))
* **web-client:** stop home from bouncing back to setup on stale cache ([4198bb5](https://github.com/diazjhozua/tydee/commit/4198bb59b15dc2dd34c25730be8f91c125b217fb))
* **web-client:** switch to Inter and repair font variable wiring ([51a5dc3](https://github.com/diazjhozua/tydee/commit/51a5dc3ad2833264b68a7bc9a94d1dd404510098))
