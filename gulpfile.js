var gulp = require('gulp');
var connect = require('gulp-connect');
var flipCss = require('css-flip');
var Transform = require('stream').Transform;

// Flips CSS for right-to-left layouts (replaces the old gulp-css-flipper plugin).
function flipper() {
    return new Transform({
        objectMode: true,
        transform: function(file, enc, cb) {
            if (file.isBuffer()) {
                file.contents = Buffer.from(flipCss(file.contents.toString('utf8')));
            }
            cb(null, file);
        }
    });
}

function serve(done) {
    connect.server({
        root: 'build',
        livereload: true,
        port: 8080,
    });
    done();
}

function html() {
    return gulp.src('src/*.html')
    .pipe(gulp.dest('build')).pipe(connect.reload());
}

function cssFlip() {
    return gulp.src(['src/css/*.css', '!src/css/style.css'])
    .pipe(flipper())
    .pipe(gulp.dest('build/css')).pipe(connect.reload());
}

function cssNoFlip() {
    return gulp.src('src/css/style.css')
    .pipe(gulp.dest('build/css')).pipe(connect.reload());
}

var css = gulp.parallel(cssFlip, cssNoFlip);

function js() {
    return gulp.src('src/js/*.js')
    .pipe(gulp.dest('build/js')).pipe(connect.reload());
}

// Fonts and images are binary, so gulp 5 must not read them as text.
function fonts() {
    return gulp.src('src/fonts/*', { encoding: false })
    .pipe(gulp.dest('build/fonts')).pipe(connect.reload());
}

function images() {
    return gulp.src('src/images/*', { encoding: false })
    .pipe(gulp.dest('build/images')).pipe(connect.reload());
}

var build = gulp.parallel(html, css, js, fonts, images);

function watch() {
    gulp.watch('src/**/*', build);
}

exports.html = html;
exports.css = css;
exports.js = js;
exports.fonts = fonts;
exports.images = images;
exports.build = build;
exports.connect = serve;
exports.watch = watch;
exports.default = gulp.series(build, gulp.parallel(serve, watch));
