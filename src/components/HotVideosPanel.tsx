import { useState, useEffect, useCallback } from 'react';
import { HotVideoItem } from '../types';
import { getHotVideos } from '../services/datasource';

interface Props {
  industry: string;
}

export default function HotVideosPanel({ industry }: Props) {
  const [videos, setVideos] = useState<HotVideoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const fetchVideos = useCallback(async (pageNum: number) => {
    if (!industry) return;
    setLoading(true);
    setError('');
    try {
      const items = await getHotVideos(industry, pageNum, 5);
      if (pageNum === 1) {
        setVideos(items);
        setExpanded(new Set());
      } else {
        setVideos((prev) => [...prev, ...items]);
      }
    } catch (e: any) {
      const msg = e?.message || String(e);
      if (msg.includes('API Key')) {
        setError('请先在设置页配置 DeepSeek API Key');
      } else {
        setError('获取失败：' + msg);
      }
    } finally {
      setLoading(false);
    }
  }, [industry]);

  useEffect(() => {
    setPage(1);
    setVideos([]);
    if (industry) {
      fetchVideos(1);
    }
  }, [industry, fetchVideos]);

  function handleLoadMore() {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchVideos(nextPage);
  }

  function toggleExpand(idx: number) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  return (
    <div className="hot-videos-panel">
      <h3 className="panel-header">📊 最新资讯</h3>
      {!industry ? (
        <div className="panel-placeholder">请先确认行业领域，然后自动获取最新资讯</div>
      ) : loading && videos.length === 0 ? (
        <div className="panel-loading">⏳ 正在搜索最新资讯...</div>
      ) : error ? (
        <div className="panel-error">{error}</div>
      ) : videos.length === 0 ? (
        <div className="panel-empty">暂无数据，请确认行业名称是否正确</div>
      ) : (
        <>
          {videos.map((v, i) => {
            const isExpanded = expanded.has(i);
            return (
              <div key={i} className={`hot-video-item${isExpanded ? ' expanded' : ''}`}>
                {v.url ? (
                  <a
                    href={v.url}
                    className={`hot-video-link${isExpanded ? '' : ' truncated'}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {v.title}
                  </a>
                ) : (
                  <span className={`hot-video-title${isExpanded ? '' : ' truncated'}`}>
                    {v.title}
                  </span>
                )}
                <button
                  className="hot-video-expand-btn"
                  onClick={() => toggleExpand(i)}
                  title={isExpanded ? '收起' : '展开'}
                >
                  {isExpanded ? '▲' : '▼'}
                </button>
              </div>
            );
          })}
          <div className="panel-footer">
            {loading ? (
              <span className="panel-loading">加载中...</span>
            ) : (
              <button className="load-more-btn" onClick={handleLoadMore}>
                加载更多
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
